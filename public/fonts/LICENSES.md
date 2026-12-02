# Font licences

Kripalayam serves these fonts from its own site. The browser does not download fonts from Google.

All three font families are licensed under the **SIL Open Font License, Version 1.1 (OFL-1.1)**. The full licence text is at the end of this file. The official text is at https://openfontlicense.org/ and https://scripts.sil.org/OFL.

| Font family         | Files in this folder                                                                                            | Copyright (as stated in the font file)                                                                                | Source                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| DM Sans             | `dm-sans-latin.woff2`, `dm-sans-latin-ext.woff2`                                                                | Copyright 2014 The DM Sans Project Authors (https://github.com/googlefonts/dm-fonts)                                  | https://fonts.google.com/specimen/DM+Sans                  |
| Lora                | `lora-latin.woff2`, `lora-latin-ext.woff2`                                                                      | Copyright 2011 The Lora Project Authors (https://github.com/cyrealtype/Lora-Cyrillic), with Reserved Font Name "Lora" | https://fonts.google.com/specimen/Lora                     |
| Noto Sans Malayalam | `noto-sans-malayalam-latin.woff2`, `noto-sans-malayalam-latin-ext.woff2`, `noto-sans-malayalam-malayalam.woff2` | Copyright 2022 The Noto Project Authors (https://github.com/notofonts/malayalam)                                      | https://fonts.google.com/noto/specimen/Noto+Sans+Malayalam |

## How the files were obtained

- The CSS came from the Google Fonts request that the site used before H-4. The files came from the URLs in that CSS (`fonts.gstatic.com`). The files were downloaded on 2026-12-02.
- Google splits each family into character ranges (for example "latin", "latin-ext", "malayalam"). This folder keeps only the ranges that the site needs for Latin and Malayalam text. The `unicode-range` values in `src/styles.css` match Google's values.
- The files are unchanged copies of the Google Fonts files. They were not edited.
- Each file is a variable font. The weights the site uses are:
  - DM Sans: 400 to 700 (the files support 100 to 1000)
  - Lora: 400 to 600 (the files support 400 to 700)
  - Noto Sans Malayalam: 400 to 600 (the files support 100 to 900)

## Licence text: SIL Open Font License, Version 1.1

Copyright notices for the fonts are listed in the table above.

```
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Copyright Holder(s)" refers to all individuals or companies who have
a copyright ownership of the Font Software.

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```
