param(
    [Parameter(Mandatory=$true)][string]$Work,
    [Parameter(Mandatory=$true)][string]$Name,
    [ValidateSet("base","draft","full")][string]$Stage="base",
    [string]$Credit="",
    [switch]$Pixel
)
$ErrorActionPreference="Stop"
Add-Type -AssemblyName System.Drawing
$root=(Resolve-Path -LiteralPath $Work).Path
$out=Join-Path $root "output"
New-Item -ItemType Directory -Force -Path $out | Out-Null
function New-SpriteGraphics([Drawing.Bitmap]$bitmap) {
    $g=[Drawing.Graphics]::FromImage($bitmap)
    $g.PixelOffsetMode='Half'
    if($Pixel){ $g.InterpolationMode='NearestNeighbor' }
    else { $g.InterpolationMode='HighQualityBicubic' }
    return $g
}
function Get-SpriteBox([Drawing.Bitmap]$bitmap) {
    $left=$bitmap.Width; $right=-1; $top=$bitmap.Height; $bottom=-1
    for($y=0;$y -lt $bitmap.Height;$y++){
        for($x=0;$x -lt $bitmap.Width;$x++){
            if($bitmap.GetPixel($x,$y).A -lt 20){ continue }
            if($x -lt $left){$left=$x}
            if($x -gt $right){$right=$x}
            if($y -lt $top){$top=$y}
            if($y -gt $bottom){$bottom=$y}
        }
    }
    if($right -lt 0){throw "Empty image or cell"}
    return [Drawing.Rectangle]::new($left,$top,($right-$left+1),($bottom-$top+1))
}
function Export-Sprite([string]$file,[int]$side,[string]$dest) {
    $src=[Drawing.Bitmap]::new($file)
    $canvas=[Drawing.Bitmap]::new($side,$side)
    $g=New-SpriteGraphics $canvas
    try {
        if($src.PixelFormat -notmatch 'Alpha|Argb' -and $src.GetPixel(0,0).A -gt 0){throw "Transparent PNG required: $file"}
        if($src.GetPixel(0,0).A -gt 20){throw "Check background transparency: $file"}
        $box=Get-SpriteBox $src
        $maxH=if($side -eq 224){148}else{86}
        $scale=[Math]::Min(($side*.89/$box.Width),($maxH/$box.Height))
        $w=[Math]::Max(1,[int]($box.Width*$scale))
        $h=[Math]::Max(1,[int]($box.Height*$scale))
        $y=if($side -eq 224){168-$h}else{($side-$h)/2}
        $target=[Drawing.Rectangle]::new((($side-$w)/2),$y,$w,$h)
        $g.DrawImage($src,$target,$box,[Drawing.GraphicsUnit]::Pixel)
        $canvas.Save($dest,[Drawing.Imaging.ImageFormat]::Png)
    } finally {$g.Dispose(); $src.Dispose(); $canvas.Dispose()}
}
$card=Join-Path $out "card.png"
Export-Sprite "$root/hero.png" 224 $card
$pack=@("$PSScriptRoot/cursorparty.py",$Name,$card)
if($Credit){$pack+=@("--credit",$Credit)}
if(Test-Path -LiteralPath "$root/token.png"){
    Export-Sprite "$root/token.png" 96 "$out/pointer.png"
    $pack+=@("--pointer","$out/pointer.png")
}
if($Stage -ne "base"){
    $atlas=[Drawing.Bitmap]::new(2688,4480)
    $g=New-SpriteGraphics $atlas
    try {
        for($batch=1;$batch -le 5;$batch++){
            $path="$root/sheet$batch.png"
            $missing=!(Test-Path -LiteralPath $path)
            if($missing -and $Stage -eq "full"){throw "Missing $path"}
            if($missing){Write-Warning "Static fallback for sheet $batch"; $path=$card}
            $src=[Drawing.Bitmap]::new($path)
            try {
                $cols=if($missing){1}elseif($src.Width -eq $src.Height){4}elseif($src.Width -eq 3*$src.Height){12}else{throw "Expected 1:1 or 3:1 sheet: $path"}
                if($src.Width % $cols){throw "Non-integral cells: $path"}
                $cell=[int]($src.Width/$cols)
                for($r=0;$r -lt 4;$r++){
                    for($f=0;$f -lt 12;$f++){
                        $sx=[int][math]::Floor($f*$cols/12)*$cell
                        $sy=if($missing){0}else{$r*$cell}
                        $to=[Drawing.Rectangle]::new(($f*224),((($batch-1)*4+$r)*224),224,224)
                        $from=[Drawing.Rectangle]::new($sx,$sy,$cell,$cell)
                        $g.DrawImage($src,$to,$from,[Drawing.GraphicsUnit]::Pixel)
                    }
                }
            } finally {$src.Dispose()}
        }
        $atlas.Save("$out/atlas.png",[Drawing.Imaging.ImageFormat]::Png)
    } finally {$g.Dispose();$atlas.Dispose()}
    $pack+=@("--atlas","$out/atlas.png")
}
$temp=Join-Path $out ([guid]::NewGuid().ToString()+".cursorparty")
$pack+=@("-o",$temp)
& python @pack
if($LASTEXITCODE){throw "Pack failed"}
$target=Join-Path $out "$Stage.cursorparty"
Move-Item -LiteralPath $temp -Destination $target -Force
Get-Item -LiteralPath $target | Select-Object FullName,Length
