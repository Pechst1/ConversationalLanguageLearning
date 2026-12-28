"""Make an mp3 louder without encoding it again.

Every frame of an mp3 says how loud it is to be played (``global_gain``, in steps of 1.5 dB).
Raising that number is all it takes: no decoder, no loss, no extra program on the server.
Only what the speech provider sends is read here: Layer III, one channel, no checksum.
Anything else comes back as it was, because a quiet voice is better than a broken one.
"""

from __future__ import annotations

_KBITS = {
    3: (0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320),
    2: (0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160),
}
_HERTZ = {3: (44100, 48000, 32000), 2: (22050, 24000, 16000)}
#: Where the gains are, in bits after the frame's header: MPEG-1 has two parts, MPEG-2 one.
_GAINS = {3: (39, 98), 2: (30,)}


def louder(mp3: bytes, steps: int) -> bytes:
    """The same sound, ``steps`` times 1.5 dB louder."""

    out = bytearray(mp3)
    at = 0
    if mp3[:3] == b"ID3" and len(mp3) > 10:
        at = 10 + (mp3[6] << 21 | mp3[7] << 14 | mp3[8] << 7 | mp3[9])
    if at >= len(mp3):
        return mp3
    while at + 4 <= len(mp3):
        if mp3[at : at + 3] == b"TAG":
            break
        version, rate = mp3[at + 1] >> 3 & 3, mp3[at + 2] >> 2 & 3
        layer_three_unchecked = mp3[at] == 0xFF and mp3[at + 1] & 0xE7 == 0xE3
        if not layer_three_unchecked or version not in _KBITS or rate == 3 or mp3[at + 3] >> 6 != 3:
            return mp3
        kbits = mp3[at + 2] >> 4
        if not 0 < kbits < 15:
            return mp3
        size = (144 if version == 3 else 72) * _KBITS[version][kbits] * 1000 // _HERTZ[version][rate] + (mp3[at + 2] >> 1 & 1)
        if at + size > len(mp3):  # the last frame was cut off
            break
        for bit in _GAINS[version]:
            first, shift = at + 4 + bit // 8, 8 - bit % 8
            pair = int.from_bytes(out[first : first + 2], "big")
            gain = pair >> shift & 0xFF
            if gain:  # nought is silence, or the frame that only describes the file
                pair += (min(255, gain + steps) - gain) << shift
                out[first : first + 2] = pair.to_bytes(2, "big")
        at += size
    return bytes(out)


__all__ = ["louder"]
