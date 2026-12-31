// Sample the public CatClips API of the local build. Keep species-specific
// geometry, secondary motion and rendering in the supplied authoring runtime.
#include "cat_clips.h"
#include <iomanip>
#include <iostream>
#include <string>
int main(){
    using namespace cat;
    const auto& clips=CatClips::instance();
    const std::string names[]={"idle","walk","run","sit","loading","lieDown","sleep","wake",
        "pawLeft","pawRight","pawBoth","spinFall","purr360","stretch","meow","roll"};
    std::cout<<std::setprecision(16)<<'[';
    for(int i=0;i<248;i++){
        int r=i/12;
        int n=r>=20||r==16?0:r>=17?r-17:r;
        if(names[n]!=clips.meta(ClipId(n)).name)return 2;
        double yaw=i>=240?(i-240)*TAU/8:r>=17?-2.38:.79;
        double t=i>=240?0:(i%12)/((r==5||r==7||r==11||r==16)?11.:12.);
        auto p=clips.eval(ClipId(n),t,yaw);
        double fields[CatPose::TOTAL_FIELDS]={};
        p.packAll(fields);
        if(i)std::cout<<',';
        std::cout<<'[';
        for(int j=0;j<CatPose::TOTAL_FIELDS;j++){
            if(j)std::cout<<',';
            std::cout<<fields[j];
        }
        std::cout<<']';
    }
    std::cout<<"]\n";
}
