// Run only with a disposable destination directory.
#import <Foundation/Foundation.h>
#include <iostream>
#include "buddies.h"
int main(int argc,char** argv){
  if(argc!=3)return 1;
  namespace a=cat::buddy::animal;
  namespace fs=std::filesystem;
  fs::path dest(argv[1]),source(argv[2]);
  if(!fs::is_directory(dest)||!fs::is_empty(dest))return 2;
  a::init(dest);
  auto result=a::install({source});
  if(result.community!=1||result.added!=1||result.selected!=47)return 3;
  a::File in,out;
  if(!in.read(source)||!out.read(a::location(47))||in.bytes!=out.bytes)return 4;
  a::init(dest);
  if(!a::installed(47)||a::install({source}).duplicates!=1)return 5;
  std::vector<uint32_t> pixels;
  if(!out.atlas.empty()&&!a::loadAtlas(47,pixels))return 6;
  std::cout<<in.name<<" slot=47 reloaded, bytes identical, duplicate recognized, atlas pixels="<<pixels.size()<<"\n";
}
