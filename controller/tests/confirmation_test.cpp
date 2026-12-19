#include "../src/confirmation.h"
#include <cassert>
int main() {
  assert(!readyExpired(60049,50));
  assert(readyExpired(60050,50));
  assert(readyExpired(59999,UINT32_MAX));
  assert(!confirmsRequest(100,300,150,false));
  assert(confirmsRequest(300,450,150,false));
  assert(!confirmsRequest(300,450,150,true));
  assert(!confirmsRequest(300,2300,150,false));
  assert(confirmsRequest(300,2300,150,true));
  assert(!confirmsRequest(300,5300,150,true));
}
