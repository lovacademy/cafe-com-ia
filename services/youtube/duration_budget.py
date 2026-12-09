"""Offline duration estimation calibrated against recordings of the same voice."""
import math
import re

TARGET=240.0
LOW=210.0
HIGH=265.0
# Episode 002 first recording: about 136 s, 1902 story chars + fixed intro/outro.
# Bootstrap only; replaced with the observed rate from completed recordings.
BOOTSTRAP_CHARS_PER_SECOND=15.5

def count_chars(texts):
    return sum(len(" ".join(t.split())) for t in texts)

def estimate(texts,rate=BOOTSTRAP_CHARS_PER_SECOND,fixed_seconds=0.0):
    if not 8<=rate<=25:raise ValueError("Invalid measured speech rate")
    # Character-based estimate, not a promise about exact generated speech.
    return count_chars(texts)/rate+fixed_seconds

def body_budget(count,rate,fixed_seconds,credit_cap=2000,credit_rate=0.5,fixed_chars=0):
    # Ceiling accounts for rounding on each separate TTS request.
    ceiling=math.floor((credit_cap-count-2)/credit_rate)-fixed_chars
    ideal=round((TARGET-fixed_seconds)*rate)
    return min(ceiling,ideal)

def speed_for(raw):
    # Never force a four-minute duration with extreme time stretching.
    if raw<LOW:return max(0.95,raw/LOW)
    if raw>HIGH:return min(1.05,raw/HIGH)
    return 1.0

def approved(seconds):
    return LOW<=seconds<=HIGH

def preflight_approved(seconds):
    # Allow a natural near-four-minute episode, while keeping a 20-second
    # safety margin above the measured publication minimum of 180 seconds.
    return math.isfinite(seconds) and 200<=seconds<=HIGH

def publishable(seconds):
    # Publication is authorized for any complete episode of at least 3 minutes.
    return math.isfinite(seconds) and seconds>=180

def profile(chars,seconds):
    rate=chars/seconds if seconds>0 else 0
    return rate if chars>=800 and 8<=rate<=25 else None
