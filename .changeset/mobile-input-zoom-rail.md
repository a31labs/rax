---
"@a31labs/rax": patch
---

Touch screens: text fields (Input, Textarea, Combobox, TagInput, OTPInput and the inputs built on them) use 16px text on coarse pointers, so iOS no longer zooms in on focus; new token `--rax-fs-input`. RailShell: below 640px the bottom tab bar's tabs share its width instead of taking 64px each, so six or seven fit a 360px screen without scrolling sideways.
