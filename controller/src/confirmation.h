#pragma once
#include <stdint.h>

inline bool readyExpired(uint32_t now, uint32_t readyAt) {
  return now - readyAt >= 60000u;
}

// Ignore a button already down when a new request arrives, including debounce.
inline bool confirmsRequest(uint32_t pressedAt, uint32_t releasedAt, uint32_t requestedAt, bool pairing) {
  const uint32_t age = pressedAt - requestedAt;
  const uint32_t held = releasedAt - pressedAt;
  if (age < 100 || age >= 60000) return false;
  return pairing ? held >= 1500 && held < 4000 : held < 1000;
}
