# Bölümler

60 özgün bölüm, zorluk puanına göre kolaydan zora sıralı. Bütün bölümler bu proje için tasarlandı. Başka oyunlardan ya da hazır koleksiyonlardan bölüm alınmaz.

<StatGrid :items="[
  { label: 'Bölüm', value: 60, icon: 'grid-dots', tone: 'brand' },
  { label: 'Zorluk puanı', value: '1–94', icon: 'flask', tone: 'tip' },
]" />

## Gruplar

| Grup | Bölümler | Puan | Kaynak |
| --- | --- | --- | --- |
| Isınma | 1–15 | 1–11 | Elle çizilenler ve ilk üreticinin kolay kalanları |
| Depo | 16–30 | 12–27 | İlk üretici, elle seçildi (`cs-10` elle çizildi) |
| Usta | 31–45 | 27–57 | Yeni üretici, elle seçildi |
| Efsane | 46–60 | 58–94 | Yeni üretici, elle seçildi |

Her grubun çözülmemiş ilk üç bölümü açıktır. Takılan oyuncu bir bölümü atlayabilir, iyi bir oyuncu doğrudan Usta ya da Efsane'den başlayabilir.

## Zorluk puanı {#zorluk-puani}

Puanı `tools/difficulty.ts` hesaplar: **fazla itme + kasa değişimi + itme sayısının dörtte biri**.

- **Fazla itme:** Kasalar tahtada tek başına olsaydı kaç itme yeterdi? Çözümün bunun üstünde kalan kısmı, kasaların birbirine ne kadar engel olduğunu gösterir.
- **Kasa değişimi:** Çözümde kaç kez başka bir kasaya geçmek gerekiyor. En az itmeli çözümler arasında en az değişen sayılır.
- **İtme sayısı** az ağırlık taşır. Uzun bölüm sabır ister, ama tek başına zor değildir.

> [!IMPORTANT]
> Puan bir bölümün zor olduğunu gösterir, eğlenceli olduğunu göstermez. Yeni bölümler oynanarak doğrulanır.

## Liste

**En az itme** ve **En az hamle** (yürümeler dahil) kesin en küçük değerler. Yıldızlar en az hamleye göre verilir. Kimlikler kayıtlı skorların anahtarı olduğu için sırayla aynı gitmez.

| # | Kimlik | Ad | Boyut | Kasa | Puan | Fazla itme | Kasa değişimi | En az itme | En az hamle | 3 yıldız | 2 yıldız |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | `cs-01` | First Push | 7×5 | 1 | 1 | 0 | 1 | 1 | 1 | ≤ 2 | ≤ 2 |
| 02 | `cs-02` | Both Ways | 8×5 | 2 | 3 | 0 | 2 | 2 | 3 | ≤ 4 | ≤ 5 |
| 03 | `cs-03` | Pillar | 7×5 | 2 | 3 | 0 | 2 | 4 | 23 | ≤ 26 | ≤ 35 |
| 04 | `cs-04` | Split Room | 8×6 | 2 | 3 | 0 | 2 | 5 | 19 | ≤ 21 | ≤ 29 |
| 05 | `cs-05` | Two Halls | 9×7 | 4 | 6 | 0 | 4 | 6 | 26 | ≤ 29 | ≤ 39 |
| 06 | `cs-07` | Crossroads | 9×7 | 3 | 6 | 0 | 3 | 10 | 42 | ≤ 47 | ≤ 63 |
| 07 | `cs-08` | Loading Bay | 8×7 | 3 | 6 | 0 | 3 | 10 | 50 | ≤ 55 | ≤ 75 |
| 08 | `cs-09` | Inner Court | 10×8 | 4 | 7 | 0 | 4 | 10 | 42 | ≤ 47 | ≤ 63 |
| 09 | `cs-06` | Side Door | 9×7 | 4 | 9 | 2 | 5 | 9 | 50 | ≤ 55 | ≤ 75 |
| 10 | `cs-23` | Switchyard | 9×10 | 3 | 9 | 0 | 3 | 24 | 48 | ≤ 53 | ≤ 72 |
| 11 | `cs-12` | Corner Stack | 7×9 | 4 | 10 | 2 | 4 | 17 | 38 | ≤ 42 | ≤ 57 |
| 12 | `cs-17` | Big Hall | 8×9 | 3 | 10 | 2 | 3 | 20 | 37 | ≤ 41 | ≤ 56 |
| 13 | `cs-22` | Long Way Down | 7×10 | 4 | 10 | 0 | 4 | 23 | 58 | ≤ 64 | ≤ 87 |
| 14 | `cs-27` | The Bend | 9×8 | 3 | 11 | 0 | 4 | 28 | 72 | ≤ 80 | ≤ 108 |
| 15 | `cs-30` | Last Delivery | 10×10 | 3 | 11 | 0 | 3 | 32 | 58 | ≤ 64 | ≤ 87 |
| 16 | `cs-18` | Middle Lane | 8×9 | 4 | 12 | 2 | 5 | 20 | 52 | ≤ 58 | ≤ 78 |
| 17 | `cs-19` | Narrow Neck | 7×10 | 4 | 12 | 2 | 5 | 21 | 43 | ≤ 48 | ≤ 65 |
| 18 | `cs-26` | Assembly Line | 10×9 | 3 | 12 | 2 | 3 | 27 | 53 | ≤ 59 | ≤ 80 |
| 19 | `cs-25` | Open Floor | 10×8 | 4 | 13 | 2 | 4 | 26 | 61 | ≤ 68 | ≤ 92 |
| 20 | `cs-16` | Drain Pipe | 7×9 | 3 | 14 | 4 | 5 | 19 | 42 | ≤ 47 | ≤ 63 |
| 21 | `cs-29` | Night Shift | 8×10 | 4 | 14 | 2 | 4 | 31 | 101 | ≤ 112 | ≤ 152 |
| 22 | `cs-10` | Tight Corner | 8×7 | 3 | 16 | 6 | 6 | 16 | 53 | ≤ 59 | ≤ 80 |
| 23 | `cs-13` | Three Doors | 9×9 | 4 | 17 | 6 | 6 | 18 | 38 | ≤ 42 | ≤ 57 |
| 24 | `cs-24` | Winding Stairs | 9×9 | 4 | 17 | 4 | 7 | 24 | 82 | ≤ 91 | ≤ 123 |
| 25 | `cs-21` | Top Shelf | 9×7 | 4 | 18 | 6 | 6 | 22 | 54 | ≤ 60 | ≤ 81 |
| 26 | `cs-20` | Zigzag | 8×10 | 4 | 19 | 6 | 8 | 21 | 55 | ≤ 61 | ≤ 83 |
| 27 | `cs-14` | Staircase | 8×10 | 4 | 20 | 8 | 7 | 18 | 48 | ≤ 53 | ≤ 72 |
| 28 | `cs-11` | Side Shelf | 7×8 | 4 | 21 | 12 | 5 | 17 | 33 | ≤ 37 | ≤ 50 |
| 29 | `cs-15` | Low Ceiling | 9×6 | 4 | 24 | 12 | 7 | 19 | 38 | ≤ 42 | ≤ 57 |
| 30 | `cs-28` | Back Office | 8×10 | 4 | 27 | 12 | 7 | 31 | 81 | ≤ 90 | ≤ 122 |
| 31 | `cs-31` | Small Cellar | 7×7 | 4 | 27 | 10 | 13 | 15 | 45 | ≤ 50 | ≤ 68 |
| 32 | `cs-32` | Tool Room | 6×7 | 5 | 30 | 12 | 13 | 19 | 51 | ≤ 57 | ≤ 77 |
| 33 | `cs-33` | Six Corners | 7×7 | 5 | 34 | 14 | 15 | 21 | 51 | ≤ 57 | ≤ 77 |
| 34 | `cs-34` | Attic Stairs | 7×7 | 5 | 35 | 16 | 14 | 21 | 74 | ≤ 82 | ≤ 111 |
| 35 | `cs-35` | Side Pocket | 7×7 | 4 | 37 | 16 | 15 | 22 | 77 | ≤ 85 | ≤ 116 |
| 36 | `cs-36` | Tea Break | 9×7 | 4 | 39 | 18 | 15 | 23 | 65 | ≤ 72 | ≤ 98 |
| 37 | `cs-37` | Hairpin | 7×9 | 4 | 41 | 18 | 16 | 26 | 86 | ≤ 95 | ≤ 129 |
| 38 | `cs-38` | Boiler Room | 7×8 | 4 | 42 | 18 | 17 | 27 | 100 | ≤ 110 | ≤ 150 |
| 39 | `cs-39` | Funnel | 8×9 | 4 | 45 | 20 | 16 | 36 | 126 | ≤ 139 | ≤ 189 |
| 40 | `cs-40` | Spiral | 7×8 | 4 | 47 | 22 | 18 | 26 | 84 | ≤ 93 | ≤ 126 |
| 41 | `cs-41` | Broken Steps | 8×8 | 4 | 49 | 16 | 25 | 31 | 93 | ≤ 103 | ≤ 140 |
| 42 | `cs-42` | Short Fuse | 9×8 | 5 | 51 | 26 | 17 | 32 | 87 | ≤ 96 | ≤ 131 |
| 43 | `cs-43` | Twin Vaults | 8×7 | 4 | 52 | 26 | 18 | 32 | 97 | ≤ 107 | ≤ 146 |
| 44 | `cs-44` | Crooked House | 7×8 | 5 | 56 | 24 | 23 | 37 | 106 | ≤ 117 | ≤ 159 |
| 45 | `cs-45` | Bottleneck | 7×9 | 5 | 57 | 26 | 21 | 38 | 126 | ≤ 139 | ≤ 189 |
| 46 | `cs-46` | Full House | 9×7 | 6 | 58 | 28 | 21 | 35 | 100 | ≤ 110 | ≤ 150 |
| 47 | `cs-47` | Knot | 9×7 | 5 | 62 | 30 | 22 | 38 | 131 | ≤ 145 | ≤ 197 |
| 48 | `cs-48` | Long Shelf | 7×9 | 5 | 63 | 32 | 21 | 39 | 108 | ≤ 119 | ≤ 162 |
| 49 | `cs-49` | Cold Storage | 8×8 | 5 | 64 | 32 | 22 | 38 | 114 | ≤ 126 | ≤ 171 |
| 50 | `cs-50` | Chimney | 8×7 | 5 | 65 | 30 | 24 | 42 | 122 | ≤ 135 | ≤ 183 |
| 51 | `cs-51` | Hourglass | 8×10 | 3 | 66 | 38 | 15 | 50 | 125 | ≤ 138 | ≤ 188 |
| 52 | `cs-52` | Lost Keys | 8×8 | 4 | 69 | 32 | 27 | 38 | 170 | ≤ 187 | ≤ 255 |
| 53 | `cs-53` | Ring Road | 8×8 | 5 | 71 | 38 | 21 | 49 | 153 | ≤ 169 | ≤ 230 |
| 54 | `cs-54` | Anchor | 9×8 | 4 | 72 | 36 | 24 | 46 | 148 | ≤ 163 | ≤ 222 |
| 55 | `cs-55` | Clockwork | 7×8 | 5 | 75 | 38 | 25 | 46 | 138 | ≤ 152 | ≤ 207 |
| 56 | `cs-56` | Hook | 8×10 | 4 | 75 | 42 | 19 | 54 | 146 | ≤ 161 | ≤ 219 |
| 57 | `cs-57` | Backstage | 8×7 | 5 | 76 | 40 | 25 | 45 | 167 | ≤ 184 | ≤ 251 |
| 58 | `cs-58` | Needle | 7×8 | 5 | 79 | 40 | 26 | 50 | 161 | ≤ 178 | ≤ 242 |
| 59 | `cs-59` | Double Bind | 8×10 | 5 | 86 | 50 | 22 | 55 | 167 | ≤ 184 | ≤ 251 |
| 60 | `cs-60` | Grand Finale | 8×9 | 5 | 94 | 56 | 22 | 62 | 175 | ≤ 193 | ≤ 263 |

## Haritalar

Harita karakterleri: `#` duvar, `@` oyuncu, `$` kasa, `.` hedef, `*` hedefteki kasa, `+` hedefteki oyuncu.

<details>
<summary>1. First Push</summary>

```text
#######
#     #
# @$. #
#     #
#######
```

</details>

<details>
<summary>2. Both Ways</summary>

```text
########
#      #
# .$@$.#
#      #
########
```

</details>

<details>
<summary>3. Pillar</summary>

```text
#######
#.   .#
# $#$ #
#  @  #
#######
```

</details>

<details>
<summary>4. Split Room</summary>

```text
 #######
 #  #  #
## $ $ #
#@  #  #
# .  . #
########
```

</details>

<details>
<summary>5. Two Halls</summary>

```text
 ########
 #   #  #
## $  $ #
#  .#.  #
# $ #.$ #
#  .  @##
#########
```

</details>

<details>
<summary>6. Crossroads</summary>

```text
#########
#   .   #
# #$#$# #
#   @   #
# #$# # #
#.     .#
#########
```

</details>

<details>
<summary>7. Loading Bay</summary>

```text
########
#.  #  #
#.$ $  #
#. #$# #
#      #
### @  #
  ######
```

</details>

<details>
<summary>8. Inner Court</summary>

```text
##########
#        #
# $    $ #
## #..# ##
 # #..# #
## $  $ ##
#   @    #
##########
```

</details>

<details>
<summary>9. Side Door</summary>

```text
  #######
###  .  #
#  $#$# #
# .   $ #
## $#.  #
 #. @ ###
 ######
```

</details>

<details>
<summary>10. Switchyard</summary>

```text
#########
#       #
# $@$ # #
# $##   #
#   #   #
#   #   #
#       #
#    . ##
#    ..#
########
```

</details>

<details>
<summary>11. Corner Stack</summary>

```text
#######
#    .#
#  $$ #
#   $ #
#  #  #
# ... #
#   #$#
#    @#
#######
```

</details>

<details>
<summary>12. Big Hall</summary>

```text
#######
#     ##
#    $ #
#      #
#    $ #
# .#   #
#..#$###
#  #@#
######
```

</details>

<details>
<summary>13. Long Way Down</summary>

```text
#######
#    @#
# $$$$#
### # #
#     #
# .   #
#..#  #
#     #
#    .#
#######
```

</details>

<details>
<summary>14. The Bend</summary>

```text
     ####
######  #
#@$   $ #
###   $ #
#       #
#.   ####
#..  #
######
```

</details>

<details>
<summary>15. Last Delivery</summary>

```text
#######
#     ##
# $  $ #
#@$    #
#    # ###
#    #   #
#    ### #
#       .#
#      ..#
##########
```

</details>

<details>
<summary>16. Middle Lane</summary>

```text
#######
#  #  ##
# $# $ #
# $@$  #
#      #
#   .  #
#  ..###
#   .#
######
```

</details>

<details>
<summary>17. Narrow Neck</summary>

```text
  #####
###   #
#@$   #
###$$ #
  # $ #
###. ##
#  .  #
#  .  #
#.    #
#######
```

</details>

<details>
<summary>18. Assembly Line</summary>

```text
######
#    #####
# $ $@$  #
#    #   #
#      # #
#      . #
#      . #
#    # . #
##########
```

</details>

<details>
<summary>19. Open Floor</summary>

```text
##########
#        #
# $ $ #  #
# $$   ..#
###@   . #
  #      #
  #####.##
      ###
```

</details>

<details>
<summary>20. Drain Pipe</summary>

```text
#######
#.    #
####  #
  #   #
###$@ #
#  $$ #
#    ##
#..  #
######
```

</details>

<details>
<summary>21. Night Shift</summary>

```text
  ######
###    #
# $  $ #
#.#.$$ #
#.# @# #
#.# ## #
#    # #
#      #
#   #  #
########
```

</details>

<details>
<summary>22. Tight Corner</summary>

```text
  ######
  #    #
### $$ #
#  $ ###
# .. @#
#  . ##
#######
```

</details>

<details>
<summary>23. Three Doors</summary>

```text
 ########
 #   #  #
##$  #  #
#.   ## #
#.  #@# #
# # #$# #
# #$# $.#
#   .  ##
########
```

</details>

<details>
<summary>24. Winding Stairs</summary>

```text
   ######
 ###    #
 # $$#. #
## $ #  #
#   $@. #
#    #  #
# .  #  #
# . ##  #
#########
```

</details>

<details>
<summary>25. Top Shelf</summary>

```text
#####
#   ####
#   $@ ##
##$$$   #
 #  ..  #
 ###..###
   ####
```

</details>

<details>
<summary>26. Zigzag</summary>

```text
   #####
   #   #
#### . #
#.### ##
# ### #
# $ #.#
#   $.##
#  $ $@#
#    ###
######
```

</details>

<details>
<summary>27. Staircase</summary>

```text
######
#    ###
# $ .  #
#####  #
  #  $ #
###. $.#
#     $#
#  .  @#
#  #   #
########
```

</details>

<details>
<summary>28. Side Shelf</summary>

```text
#######
#     #
# $$..#
#   *##
#  #  #
##$#  #
 #+#  #
 ######
```

</details>

<details>
<summary>29. Low Ceiling</summary>

```text
#########
#   ..*@#
#  $* # #
##$  #  #
 #   #  #
 ########
```

</details>

<details>
<summary>30. Back Office</summary>

```text
########
#      #
#  $ $ #
####   #
#   #  #
#  .# ##
#   #$ #
#   .. #
# @$.  #
########
```

</details>

<details>
<summary>31. Small Cellar</summary>

```text
 #####
##  .##
#  $. #
# $.$ #
## $. #
 ##@###
  ###
```

</details>

<details>
<summary>32. Tool Room</summary>

```text
######
#  $.#
#.  ##
#$$. #
#@$$.#
#  #.#
######
```

</details>

<details>
<summary>33. Six Corners</summary>

```text
 ######
##.  .#
#@$ $ #
# *$ ##
##$   #
 #. . #
 ######
```

</details>

<details>
<summary>34. Attic Stairs</summary>

```text
#######
#. ##@#
# $.$ #
#  .$ #
# $*  #
# . ###
#####
```

</details>

<details>
<summary>35. Side Pocket</summary>

```text
    ###
#####@#
# . $ #
#   #.#
#  $$ #
#  .$.#
#######
```

</details>

<details>
<summary>36. Tea Break</summary>

```text
 #####
##   ####
#@$.* . #
### $ $ #
 #  . ###
 #    #
 ######
```

</details>

<details>
<summary>37. Hairpin</summary>

```text
  ###
 ##@###
 # $  #
##. # #
# .$ *#
#  $  #
#   ###
##. #
 ####
```

</details>

<details>
<summary>38. Boiler Room</summary>

```text
  #####
###   #
#.  # #
#  $  #
#  $  #
###$*##
 #@ ..#
 ######
```

</details>

<details>
<summary>39. Funnel</summary>

```text
########
#@.    #
#*   . #
# $##. #
#  $  ##
##  ###
# $ #
#   #
#####
```

</details>

<details>
<summary>40. Spiral</summary>

```text
  #####
  #   #
### # #
#@$.$ #
## * .#
# .$  #
#   ###
#####
```

</details>

<details>
<summary>41. Broken Steps</summary>

```text
######
#  #.#
#  $ ##
# $ $ ##
##    .#
 ###$. #
   #@#.#
   #####
```

</details>

<details>
<summary>42. Short Fuse</summary>

```text
########
#   ##+#
#    #$##
### .$. #
 ##$$$. #
 #  .  ##
 #   ###
 #####
```

</details>

<details>
<summary>43. Twin Vaults</summary>

```text
  ######
###   .#
#    # #
#   .$ #
###$.$*#
  #  #@#
  ######
```

</details>

<details>
<summary>44. Crooked House</summary>

```text
####
#  ####
#   $ #
#. $. #
## *$ #
 #$+ ##
 # . #
 #####
```

</details>

<details>
<summary>45. Bottleneck</summary>

```text
 #####
##.. #
# $  #
#. $ ##
# *#$@#
#  .$ #
##  ###
 #  #
 ####
```

</details>

<details>
<summary>46. Full House</summary>

```text
########
# $.   #
#   $. #
## *  ###
# .$#.$@#
#    $.##
########
```

</details>

<details>
<summary>47. Knot</summary>

```text
#######
#   . ###
# .$  #@#
#  # $  #
##.$ *$ #
 ## . ###
  #####
```

</details>

<details>
<summary>48. Long Shelf</summary>

```text
######
#@#  ##
# $.  #
# # $.#
# ##$.#
#*  $ #
#    .#
###   #
  #####
```

</details>

<details>
<summary>49. Cold Storage</summary>

```text
 ######
 #+#  ##
 #$ *. #
## #$$ #
#    $.#
#   #. #
#####  #
    ####
```

</details>

<details>
<summary>50. Chimney</summary>

```text
####
#  #####
#  $   #
#.  $  #
#$# #$##
# .. *+#
########
```

</details>

<details>
<summary>51. Hourglass</summary>

```text
 ###
##@##
#.$ ###
#  $  #
##    #
### ####
# $    #
#    . #
#####. #
    ####
```

</details>

<details>
<summary>52. Lost Keys</summary>

```text
########
#   #  #
# # $  #
# . $ .#
##$#.# #
#@ $.  #
###  ###
  ####
```

</details>

<details>
<summary>53. Ring Road</summary>

```text
########
#  #.. #
#      #
# #$.$##
#  $ $@#
# ##*# #
#.##   #
########
```

</details>

<details>
<summary>54. Anchor</summary>

```text
#####
#   #####
# .$    #
##.#$*. #
#@$   ###
###   #
  #  ##
  ####
```

</details>

<details>
<summary>55. Clockwork</summary>

```text
####
#  ####
# .   #
#$$ . #
#   ###
#.* $@#
#  $.##
######
```

</details>

<details>
<summary>56. Hook</summary>

```text
 #####
 #@  ##
 #*   #
##.$  #
#..####
#     ##
# $ $  #
####   #
   ##  #
    ####
```

</details>

<details>
<summary>57. Backstage</summary>

```text
#####
#  .####
#  $.$ #
###$.  #
#@  $* #
#  .  ##
#######
```

</details>

<details>
<summary>58. Needle</summary>

```text
#####
#@. #
#$. ###
# $$  #
# $.  #
#. $###
# . #
#####
```

</details>

<details>
<summary>59. Double Bind</summary>

```text
  ####
### .##
# . $@#
#$ $ ###
#. ##  #
## # * #
#    $.#
#      #
#####  #
    ####
```

</details>

<details>
<summary>60. Grand Finale</summary>

```text
 ####
 #@ ####
##$*$. #
# .$. .#
#   $ ##
#####  #
#      #
#     ##
#######
```

</details>

## Tasarım kuralları

1. **Özgün olmalı:** Başka oyunlardan ya da hazır koleksiyonlardan bölüm alınmaz.
2. **Çözülebilir olmalı:** `levels.test.ts` her bölümü çözücüyle çözer ve çözümü oynatarak bölümün bittiğini kontrol eder.
3. **Sıralı olmalı:** Bölümler [zorluk puanına](#zorluk-puani) göre artan sırada durur. Test bunu da kontrol eder.
4. **Baştan bitmiş olmamalı** ve **benzersiz olmalı:** Aynı harita iki kez olamaz.

## Bölüm üreticisi

`tools/generate-levels.mjs` yeni aday bölümler bulur:

```bash
node games/crate-shift/tools/generate-levels.mjs 20000 4 60
```

Sayılar sırasıyla ilk seed, kasa sayısı ve süre (saniye). Sonuç, en zordan kolaya sıralı JSON'dur. Bir seed ve kasa sayısı her zaman aynı bölümü verir.

1. **Rastgele oda:** 7–9 kare genişlik, 7–10 kare yükseklik, çoğu birbirine yakın hedefler.
2. **Geriye arama:** Çözülmüş tahtadan başlayıp kasalar hedeflerden geri çekilir. Böylece odanın çözülebilen bütün başlangıçları bulunur ve puanı en yüksek olan seçilir.
3. **Adım adım zorlaştırma:** Bir duvar eklenir ya da silinir veya bir hedef taşınır. Oda kolaylaşmadıysa değişiklik kalır. 150 deneme üst üste puanı yükseltmezse oda bitmiştir.
4. **Temizlik:** Çözümün kullanmadığı çıkmazlar duvarla doldurulur.

60.000 durumdan büyük odalar atılır. Bu sınır, ipucu aramasının telefonda da kısa kalmasını sağlar.

31–60 arası bölümler 468 adaydan geldi. Puan aralığına eşit yayılan 36 aday ölçülerle, 30'u haritalara tek tek bakılarak seçildi. Yeniden üretmek için seed ve kasa sayısı:

| Kimlik | Seed | Kasa | Kimlik | Seed | Kasa | Kimlik | Seed | Kasa |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `cs-31` | 20047 | 4 | `cs-41` | 20011 | 4 | `cs-51` | 10079 | 3 |
| `cs-32` | 60000 | 5 | `cs-42` | 70006 | 5 | `cs-52` | 20038 | 4 |
| `cs-33` | 80004 | 5 | `cs-43` | 20051 | 4 | `cs-53` | 70001 | 5 |
| `cs-34` | 70008 | 5 | `cs-44` | 70005 | 5 | `cs-54` | 30038 | 4 |
| `cs-35` | 40014 | 4 | `cs-45` | 80010 | 5 | `cs-55` | 80002 | 5 |
| `cs-36` | 20008 | 4 | `cs-46` | 90003 | 6 | `cs-56` | 20019 | 4 |
| `cs-37` | 40038 | 4 | `cs-47` | 70002 | 5 | `cs-57` | 60002 | 5 |
| `cs-38` | 20032 | 4 | `cs-48` | 60008 | 5 | `cs-58` | 50008 | 5 |
| `cs-39` | 30003 | 4 | `cs-49` | 60007 | 5 | `cs-59` | 70000 | 5 |
| `cs-40` | 30009 | 4 | `cs-50` | 50001 | 5 | `cs-60` | 80001 | 5 |

## Yeni bölüm eklemek

1. `src/logic/levels.ts` içindeki `SOURCES` listesine yeni bir kayıt ekleyin: `id`, `name`, `bestMoves`, `map`. `bestMoves` için önce `0` yazın.
2. `npm test` çalıştırın. Test doğru `bestMoves` değerini gösterir. Bölüm çözülemiyorsa ya da sıra bozuluyorsa onu da söyler.
3. Gruptaki bölüm sayısı değiştiyse `CHAPTERS` listesini güncelleyin.
4. Bu sayfadaki tabloyu ve haritaları güncelleyin.

> [!WARNING]
> Bölüm kimliği (`cs-03` gibi) kayıtlı skorların anahtarıdır. Var olan bir bölümün kimliğini değiştirmeyin, yoksa oyuncuların skorları kaybolur.
