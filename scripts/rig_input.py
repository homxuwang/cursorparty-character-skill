"""Read numeric calibration guides only. Never load or execute an input SVG."""
from pathlib import Path
from xml.etree import ElementTree as ET
import subprocess
import json
import os
import tempfile


def guides(path, base):
    if path.stat().st_size > 8 * 1024 * 1024:
        raise ValueError('SVG exceeds 8 MiB')
    text = path.read_text(encoding='utf-8-sig')
    if '<!' in text:
        raise ValueError('Use a plain SVG without DTD or comments')
    svg = ET.fromstring(text)
    if svg.get('data-base') != base:
        raise ValueError('Use the rig reference for the same species')
    values = {}
    for node in svg.iter():
        name = node.get('id', '')
        if not name.startswith('measure-'):
            continue
        key = name[8:]
        if key in values or node.tag.split('}')[-1]!='ellipse' or node.get('transform'):
            raise ValueError('Use one untransformed ellipse per measurement')
        defaults = [float(node.get('data-'+k, '0')) for k in ('rx','ry')]
        if not all(0 < x < 448 for x in defaults):
            raise ValueError('Missing or invalid guide reference radius')
        values[key] = [float(node.get(k, '0')) / r for k,r in zip(('rx','ry'),defaults)]
    if set(values) != {'front', 'side', 'back'}:
        raise ValueError('Missing measure-front, measure-side or measure-back')
    if not all(.75 <= x <= 1.25 for pair in values.values() for x in pair):
        raise ValueError('Reference ellipse radii must be within 75–125% of the original radii')
    return values


def sample(root):
    src = root.resolve() / 'src'
    if not (src / 'cat_clips.h').is_file():
        raise ValueError('Expected a trusted CursorParty checkout containing src/cat_clips.h')
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp) / 'sample-poses.exe'
        subprocess.run([os.environ.get('CXX', 'c++'), '-std=c++20', '-I' + str(src),
                        str(Path(__file__).with_name('pose_bridge.cpp')), '-o', str(exe)], check=True)
        poses = json.loads(subprocess.check_output([str(exe)]))
    if len(poses) != 248 or any(len(p)!=71 for p in poses):
        raise ValueError('Unexpected native pose schema')
    return poses
