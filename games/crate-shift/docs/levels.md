# Bölümler

120 özgün bölüm, zorluk puanına göre kolaydan zora sıralı. Buzlu bölümler sonda kendi grubunda durur ve kolaydan yeniden başlar. Bütün bölümler bu proje için tasarlandı. Başka oyunlardan ya da hazır koleksiyonlardan bölüm alınmaz.

<StatGrid :items="[
  { label: 'Bölüm', value: 120, icon: 'grid-dots', tone: 'brand' },
  { label: 'Zorluk puanı', value: '1–94', icon: 'flask', tone: 'tip' },
]" />

## Gruplar

Her grup haritada bir ada ([Ada haritası](/crate-shift/design#harita)). PR #41'den önce adları Isınma, Depo, Usta, Büyük Usta, Efsane ve Buzhane'ydi.

| Grup | Bölümler | Puan | Kaynak |
| --- | --- | --- | --- |
| Çayır | 1–15 | 1–11 | Elle çizilenler ve ilk üreticinin kolay kalanları |
| Depo | 16–30 | 12–27 | İlk üretici, elle seçildi (`cs-10` elle çizildi) |
| Orman | 31–55 | 27–42 | Yeni üretici, elle seçildi |
| Kamp | 56–80 | 43–57 | Yeni üretici, elle seçildi |
| Maden | 81–100 | 58–94 | Yeni üretici, elle seçildi |
| Buzhane | 101–120 | 2–70 | İlk üçü kuralı öğretir ve elle çizildi, gerisi üreticiden, elle seçildi |

Her grubun çözülmemiş ilk üç bölümü açıktır. Takılan oyuncu bir bölümü atlayabilir, iyi bir oyuncu doğrudan Orman, Kamp ya da Maden'den başlayabilir. Geliştirirken bütün bölümleri açmak için: [Kayıt](/crate-shift/technical#kayit).

## Buz {#buz}

- Buza itilen kasa, bir engele çarpana ya da buzun dışındaki ilk kareye varana kadar kayar. Usta kaymaz.
- Buzun üstündeki hedefte kasa ancak önünde duvar ya da başka bir kasa varsa durur. Yoksa kayıp geçer.
- Kayma ne kadar uzun olursa olsun bir itme ve bir hamledir, tek geri al ile döner.

> [!IMPORTANT]
> Buz hiçbir zaman yeni bir çözüm yolu açmaz: usta aynı kasayı buzsuz da kare kare oraya itebilirdi. Buz yalnızca seçenekleri daraltır. Bu yüzden üretici her odayı bir de buzsuz puanlar ve aradaki farkı büyütmeye çalışır. `cs-104` buzsuz 1, buzla 29 puan.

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
| 21 | `cs-29` | Night Shift | 8×10 | 4 | 14 | 2 | 4 | 31 | 101 | `cs-101` | First Slide | 9×5 | 1 | 2 | 0 | 1 | 2 | 5 | ≤ 6 | ≤ 8 |
| 102 | `cs-102` | Hard Stop | 8×7 | 1 | 2 | 0 | 1 | 2 | 6 | ≤ 7 | ≤ 9 |
| 103 | `cs-103` | Bumper | 9×6 | 2 | 3 | 0 | 2 | 3 | 13 | ≤ 15 | ≤ 20 |
| 104 | `cs-106` | Slippery Step | 7×7 | 2 | 11 | 5 | 4 | 7 | 34 | ≤ 38 | ≤ 51 |
| 105 | `cs-107` | Cold Start | 9×8 | 2 | 16 | 8 | 5 | 12 | 40 | ≤ 44 | ≤ 60 |
| 106 | `cs-108` | Frozen Yard | 8×8 | 3 | 22 | 11 | 7 | 14 | 43 | ≤ 48 | ≤ 65 |
| 107 | `cs-109` | Icicle | 8×8 | 3 | 25 | 14 | 7 | 17 | 54 | ≤ 60 | ≤ 81 |
| 108 | `cs-104` | Thin Ice | 7×8 | 2 | 29 | 18 | 6 | 19 | 64 | ≤ 71 | ≤ 96 |
| 109 | `cs-110` | Black Ice | 7×8 | 3 | 31 | 17 | 8 | 22 | 70 | ≤ 77 | ≤ 105 |
| 110 | `cs-111` | Frost Line | 7×7 | 3 | 33 | 16 | 12 | 20 | 78 | ≤ 86 | ≤ 117 |
| 111 | `cs-105` | Cold Feet | 7×8 | 3 | 36 | 19 | 11 | 22 | 101 | ≤ 112 | ≤ 152 |
| 112 | `cs-112` | Snowed In | 8×9 | 3 | 38 | 19 | 12 | 26 | 83 | ≤ 92 | ≤ 125 |
| 113 | `cs-113` | Cold Shoulder | 7×8 | 3 | 41 | 20 | 14 | 26 | 98 | ≤ 108 | ≤ 147 |
| 114 | `cs-114` | Glacier | 7×8 | 4 | 43 | 19 | 17 | 26 | 94 | ≤ 104 | ≤ 141 |
| 115 | `cs-115` | Deep Freeze | 7×10 | 3 | 47 | 28 | 11 | 33 | 109 | ≤ 120 | ≤ 164 |
| 116 | `cs-116` | Slip Knot | 9×8 | 3 | 50 | 32 | 8 | 39 | 104 | ≤ 115 | ≤ 156 |
| 117 | `cs-117` | Ice Breaker | 8×7 | 3 | 54 | 26 | 19 | 36 | 132 | ≤ 146 | ≤ 198 |
| 118 | `cs-118` | Whiteout | 7×9 | 4 | 57 | 31 | 17 | 35 | 123 | ≤ 136 | ≤ 185 |
| 119 | `cs-119` | Polar Night | 9×8 | 3 | 63 | 40 | 11 | 46 | 147 | ≤ 162 | ≤ 221 |
| 120 | `cs-120` | Absolute Zero | 8×10 | 4 | 70 | 40 | 19 | 43 | 142 | ≤ 157 | ≤ 213 |

## Haritalar

Harita karakterleri: `#` duvar, `@` oyuncu, `$` kasa, `.` hedef, `*` hedefteki kasa, `+` hedefteki oyuncu, `~` buz, `o` buzdaki hedef.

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
<summary>32. Loose Plank</summary>

```text
######
#   .#
#   $##
## $$ #
 #*.  #
 #@# .#
 ######
```

</details>

<details>
<summary>33. Corner Shop</summary>

```text
 ######
##.##@#
# *   #
# $# .#
#   $ #
##  $.#
 ######
```

</details>

<details>
<summary>34. Tool Room</summary>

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
<summary>35. Paper Trail</summary>

```text
 ######
## . .#
#@$#  #
# $ $ #
##  . #
#.$ ###
#####
```

</details>

<details>
<summary>36. Dead Weight</summary>

```text
    ###
#####+#
#  ##$#
#  #  #
#  $$ #
#*#.  #
#.   ##
######
```

</details>

<details>
<summary>37. Back Alley</summary>

```text
 ######
##@#  #
#.$#  #
#$ $  #
#.   *#
## .  #
 ######
```

</details>

<details>
<summary>38. Six Corners</summary>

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
<summary>39. Coal Chute</summary>

```text
   ###
####@##
# .$  #
#   # #
#  $*.#
#  .$ #
#######
```

</details>

<details>
<summary>40. Second Shift</summary>

```text
#######
#@ $. #
#.#   #
# $$  #
#.$ . #
#######
```

</details>

<details>
<summary>41. Attic Stairs</summary>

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
<summary>42. Cross Purpose</summary>

```text
####
#  ####
# $  .#
# $..$#
#  *  #
###@###
  ###
```

</details>

<details>
<summary>43. Goods Lift</summary>

```text
######
#+#  #
#    ##
#.*$$.#
##   $#
 ##   #
  #####
```

</details>

<details>
<summary>44. Old Stairwell</summary>

```text
######
#@#  ##
# .$. #
## $..#
# $ $ #
#   ###
#  ##
####
```

</details>

<details>
<summary>45. Side Pocket</summary>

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
<summary>46. Packing Room</summary>

```text
######
#@   ###
# #$$ .#
#* .$# #
# #  # #
#  .   #
########
```

</details>

<details>
<summary>47. Rusty Hinge</summary>

```text
   ####
 ###@ ##
##. #$ #
# $ $. #
# *$   #
#. .  ##
#######
```

</details>

<details>
<summary>48. Night Train</summary>

```text
 ####
##  #
#@* ###
#.$$  #
## $  #
 #   ##
 ## ..#
  #####
```

</details>

<details>
<summary>49. Tea Break</summary>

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
<summary>50. Side Track</summary>

```text
  ####
 ##  #
 # . #
##$  ###
#+$*   #
# $.   #
########
```

</details>

<details>
<summary>51. Double Shelf</summary>

```text
  #####
###@ .#
#  #$$#
#. #  #
#$ $  #
#   # #
# . . #
#######
```

</details>

<details>
<summary>52. Hairpin</summary>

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
<summary>53. Tin Roof</summary>

```text
#######
#@ #  #
#  #  #
#$$  $#
#.$. .#
## .  #
 ######
```

</details>

<details>
<summary>54. Boiler Room</summary>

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
<summary>55. Keystone</summary>

```text
 ####
 #  ###
##. $+#
# .$###
# $   #
##    #
 # *  #
 ######
```

</details>

<details>
<summary>56. Swap Shop</summary>

```text
########
#  #@. #
#  $ $ #
# .$#.##
##$  .#
 #    #
 ######
```

</details>

<details>
<summary>57. Wrong Turn</summary>

```text
 #####
##.$ ###
#@$    #
# .#$  #
##$   ##
 #..  #
 ######
```

</details>

<details>
<summary>58. Fish Bone</summary>

```text
  #####
###@ .#
# $ # #
#. $$ #
#  .* #
###  ##
  #  #
  ####
```

</details>

<details>
<summary>59. Trap Door</summary>

```text
  #####
 ##+ .#
## $$##
#   .#
#  $ ##
# #$. #
# *   #
#######
```

</details>

<details>
<summary>60. Funnel</summary>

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
<summary>61. Blind Corner</summary>

```text
#######
# .$. ##
#  * $@#
#..  # ##
#$# #   #
#   $   #
##  #####
 ####
```

</details>

<details>
<summary>62. Traffic Jam</summary>

```text
    ####
#####@ #
#   $ $##
# $*.#  #
## . .  #
 #   ####
 ##  #
  ####
```

</details>

<details>
<summary>63. Spiral</summary>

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
<summary>64. Slip Road</summary>

```text
   ####
####. #
#@$ $ #
## #  #
# .*  #
# #$ .#
# $.  #
#######
```

</details>

<details>
<summary>65. Broken Steps</summary>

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
<summary>66. Catacomb</summary>

```text
#######
#@..$ #
##$$  #
# ..* #
# $$  #
##.  ##
 #####
```

</details>

<details>
<summary>67. Log Jam</summary>

```text
###
#@####
# #  #
# $ .#
## * ##
#   $.#
#  $  #
#### .#
   ####
```

</details>

<details>
<summary>68. Dry Dock</summary>

```text
 #######
 #     #
##  $  #
#@$$.###
#   *###
#.##.  #
#.$    #
########
```

</details>

<details>
<summary>69. Shell Game</summary>

```text
  ####
###  ###
#  .$@ #
# $ *  #
## .$###
 # . #
 #####
```

</details>

<details>
<summary>70. Short Fuse</summary>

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
<summary>71. High Tide</summary>

```text
 ####
 #@ ###
 #  * #
 #$ # #
## $$.#
# . #.#
#     #
#######
```

</details>

<details>
<summary>72. Twin Vaults</summary>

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
<summary>73. Stone Garden</summary>

```text
 #####
##   ##
# $ $ ##
# .. $+#
##.##  #
# $##  #
#  ##  #
#  ##  #
########
```

</details>

<details>
<summary>74. Detour</summary>

```text
######
#  . #
#.$# #
# $  #
#   ###
# # #@#
#  $# #
## .* #
 #  ###
 ####
```

</details>

<details>
<summary>75. Watchtower</summary>

```text
#######
#+$   #
# #   #
# $$ .#
#.# $ #
#.  ###
#####
```

</details>

<details>
<summary>76. Crooked House</summary>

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
<summary>77. Tangle</summary>

```text
#######
#  .#@#
#   $$#
##*#$.#
 #  $ #
 #.   #
 # .  #
 ######
```

</details>

<details>
<summary>78. Pressure Point</summary>

```text
  ######
  #@$. #
###.   #
#  $*#.#
#   $  #
####  ##
   #  #
   ####
```

</details>

<details>
<summary>79. Bottleneck</summary>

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
<summary>80. Labyrinth</summary>

```text
   #####
####   #
#+*. # ##
# #$$   #
# $     #
#.####  #
###  ####
```

</details>

<details>
<summary>81. Full House</summary>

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
<summary>82. Iron Gate</summary>

```text
#######
#@##  #
# ##  #
#$$   #
#.#   #
# $ #.#
#. $. #
# $. ##
######
```

</details>

<details>
<summary>83. Knot</summary>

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
<summary>84. Long Shelf</summary>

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
<summary>85. Cold Storage</summary>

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
<summary>86. Domino</summary>

```text
  ####
 ##@ ##
 #  * #
 #.$. ##
##.#$  #
#  $   #
#   ####
#####
```

</details>

<details>
<summary>87. Chimney</summary>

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
<summary>88. Hourglass</summary>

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
<summary>89. Checkmate</summary>

```text
 #######
##@#  .#
# $# .$#
#. $ . #
#   $ .#
#####$ #
    #  #
    ####
```

</details>

<details>
<summary>90. Storm Cellar</summary>

```text
#########
#+$     #
# $$# * #
## ..  ##
 #  #  #
 #######
```

</details>

<details>
<summary>91. Lost Keys</summary>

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
<summary>92. Ring Road</summary>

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
<summary>93. Long Night</summary>

```text
######
#   .##
# $$  #
##.   #
#@* ###
#.$$#
# . #
##  #
 ####
```

</details>

<details>
<summary>94. Anchor</summary>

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
<summary>95. Clockwork</summary>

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
<summary>96. Hook</summary>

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
<summary>97. Backstage</summary>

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
<summary>98. Needle</summary>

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
<summary>99. Double Bind</summary>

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
<summary>100. Grand Finale</summary>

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

<details>
<summary>101. First Slide</summary>

```text
#########
#       #
#@$~~~ .#
#       #
#########
```

</details>

<details>
<summary>102. Hard Stop</summary>

```text
########
#   @  #
# $~~~ #
#  ~o###
#  ~~~ #
#      #
########
```

</details>

<details>
<summary>103. Bumper</summary>

```text
#########
#       #
# $~~~o.#
# $~~~~ #
#  @    #
#########
```

</details>

<details>
<summary>104. Slippery Step</summary>

```text
#####
#@ .###
#* ~~~#
#  ~~~#
# $~~##
###  #
  ####
```

</details>

<details>
<summary>105. Cold Start</summary>

```text
########
#    . ##
# ~~~ $@#
# ~~~####
#  ###
#* #
#  #
####
```

</details>

<details>
<summary>106. Frozen Yard</summary>

```text
######
#@ * #
# $  #
##~~~###
# ~#~  #
#.~~~# #
#    $.#
########
```

</details>

<details>
<summary>107. Icicle</summary>

```text
###
#.#####
# $   #
# ~~~~##
##~~~~ #
#+$~~# #
##   * #
 #######
```

</details>

<details>
<summary>108. Thin Ice</summary>

```text
 ####
 #@ ###
##*~~~#
#  ~~~#
# $o~~#
#    ##
##   #
 #####
```

</details>

<details>
<summary>109. Black Ice</summary>

```text
 #####
 #  .#
##   #
#@$$###
#~o$  #
#~~~  #
##o~ ##
 #####
```

</details>

<details>
<summary>110. Frost Line</summary>

```text
  #####
 ##o~~#
 # ~ ~#
## o~~#
#@$$  #
#  .$ #
#######
```

</details>

<details>
<summary>111. Cold Feet</summary>

```text
#######
#@  $.#
#  ~~ #
###o~ #
###~~##
#.$$  #
#     #
#######
```

</details>

<details>
<summary>112. Snowed In</summary>

```text
 ####
 #@ #
 #  ####
##$ ##.#
# $~~~ #
#  ~$~ #
## ~~o #
 ## .  #
  ######
```

</details>

<details>
<summary>113. Cold Shoulder</summary>

```text
#######
#  #@ #
#  $  #
# $~~ #
## ~~o#
 #*#~~#
 #.   #
 ######
```

</details>

<details>
<summary>114. Glacier</summary>

```text
 ####
##@ ##
# $$.#
# $ *##
# ~~~~#
##~o ~#
 # ~o~#
 ######
```

</details>

<details>
<summary>115. Deep Freeze</summary>

```text
######
#  ~~#
#  ~~#
## oo#
#   $##
#   $+#
###$  #
  # # #
  #   #
  #####
```

</details>

<details>
<summary>116. Slip Knot</summary>

```text
    #####
 ####  .#
 #   $ ##
##  $#  #
#@# ~~o #
#  $~~~ #
#   #o~ #
#########
```

</details>

<details>
<summary>117. Ice Breaker</summary>

```text
 #######
 #~~o  #
##~~~  #
#@$~~ $#
# $ #  #
#  #. .#
########
```

</details>

<details>
<summary>118. Whiteout</summary>

```text
####
#@ ###
#$$. #
#. ~~##
# $o~~#
#$ ~~~#
#.    #
#  #  #
#######
```

</details>

<details>
<summary>119. Polar Night</summary>

```text
#######
#@ ~~~###
#  ~~~  #
##$~o   #
#  # #  #
#  $$.###
#   . #
#######
```

</details>

<details>
<summary>120. Absolute Zero</summary>

```text
 #######
 #  #@ #
 #   $.#
## $.###
#    #
# *# ##
# $~o~#
## ~ ~#
 # ~~~#
 ######
```

</details>

## Tasarım kuralları

1. **Özgün olmalı:** Başka oyunlardan ya da hazır koleksiyonlardan bölüm alınmaz.
2. **Çözülebilir olmalı:** `levels.test.ts` her bölümü çözücüyle çözer ve çözümü oynatarak bölümün bittiğini kontrol eder.
3. **Sıralı olmalı:** Bölümler [zorluk puanına](#zorluk-puani) göre artan sırada durur, Buzhane kendi içinde. Test bunu da kontrol eder.
4. **Baştan bitmiş olmamalı** ve **benzersiz olmalı:** Aynı harita iki kez olamaz.

## Bölüm üreticisi

`tools/generate-levels.mjs` yeni aday bölümler bulur:

```bash
node games/crate-shift/tools/generate-levels.mjs 20000 4 60
```

Sayılar sırasıyla ilk seed, kasa sayısı ve süre (saniye). Sonuç, en zordan kolaya sıralı JSON'dur. Bir seed ve kasa sayısı her zaman aynı bölümü verir. Sona `ice` eklenirse buzlu bölüm üretir: `generate-levels.mjs 200000 2 60 ice`.

1. **Rastgele oda:** 7–9 kare genişlik, 7–10 kare yükseklik, çoğu birbirine yakın hedefler.
2. **Geriye arama:** Çözülmüş tahtadan başlayıp kasalar hedeflerden geri çekilir. Böylece odanın çözülebilen bütün başlangıçları bulunur ve puanı en yüksek olan seçilir.
3. **Adım adım zorlaştırma:** Bir duvar eklenir ya da silinir veya bir hedef taşınır. Oda kolaylaşmadıysa değişiklik kalır. 150 deneme üst üste puanı yükseltmezse oda bitmiştir.
4. **Temizlik:** Çözümün kullanmadığı çıkmazlar duvarla doldurulur.

Buzlu odalarda buz tek parça ve 5–16 karedir. Hiçbir kasa ve usta buzun üstünde başlamaz.

60.000 durumdan büyük odalar atılır. Bu sınır, ipucu aramasının telefonda da kısa kalmasını sağlar.

31–100 arası bölümler (`cs-31` ve sonrası) 550 adaydan iki turda seçildi. İlk 30'u bütün puan aralığına eşit yayıldı. İki bölüm oynanıp yeterince zor bulununca sonraki 40'ın 35'i 28–57, beşi 58–94 arasından seçildi. Her turda önce ölçülerle, sonra haritalara tek tek bakılarak elendi. Yeniden üretmek için seed ve kasa sayısı:

| Kimlik | Seed | Kasa | Kimlik | Seed | Kasa | Kimlik | Seed | Kasa |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `cs-31` | 20047 | 4 | `cs-55` | 80002 | 5 | `cs-79` | 130013 | 4 |
| `cs-32` | 60000 | 5 | `cs-56` | 20019 | 4 | `cs-80` | 120012 | 4 |
| `cs-33` | 80004 | 5 | `cs-57` | 60002 | 5 | `cs-81` | 140000 | 5 |
| `cs-34` | 70008 | 5 | `cs-58` | 50008 | 5 | `cs-82` | 150006 | 5 |
| `cs-35` | 40014 | 4 | `cs-59` | 70000 | 5 | `cs-83` | 30033 | 4 |
| `cs-36` | 20008 | 4 | `cs-60` | 80001 | 5 | `cs-84` | 180003 | 5 |
| `cs-37` | 40038 | 4 | `cs-61` | 110014 | 4 | `cs-85` | 90004 | 6 |
| `cs-38` | 20032 | 4 | `cs-62` | 120001 | 4 | `cs-86` | 30030 | 4 |
| `cs-39` | 30003 | 4 | `cs-63` | 30034 | 4 | `cs-87` | 150001 | 5 |
| `cs-40` | 30009 | 4 | `cs-64` | 40042 | 4 | `cs-88` | 20044 | 4 |
| `cs-41` | 20011 | 4 | `cs-65` | 30019 | 4 | `cs-89` | 120006 | 4 |
| `cs-42` | 70006 | 5 | `cs-66` | 20013 | 4 | `cs-90` | 40031 | 4 |
| `cs-43` | 20051 | 4 | `cs-67` | 30014 | 4 | `cs-91` | 20007 | 4 |
| `cs-44` | 70005 | 5 | `cs-68` | 120009 | 4 | `cs-92` | 30035 | 4 |
| `cs-45` | 80010 | 5 | `cs-69` | 130011 | 4 | `cs-93` | 150005 | 5 |
| `cs-46` | 90003 | 6 | `cs-70` | 20036 | 4 | `cs-94` | 40025 | 4 |
| `cs-47` | 70002 | 5 | `cs-71` | 20017 | 4 | `cs-95` | 30029 | 4 |
| `cs-48` | 60008 | 5 | `cs-72` | 50004 | 5 | `cs-96` | 140004 | 5 |
| `cs-49` | 60007 | 5 | `cs-73` | 40006 | 4 | `cs-97` | 30012 | 4 |
| `cs-50` | 50001 | 5 | `cs-74` | 110001 | 4 | `cs-98` | 140002 | 5 |
| `cs-51` | 10079 | 3 | `cs-75` | 30027 | 4 | `cs-99` | 20026 | 4 |
| `cs-52` | 20038 | 4 | `cs-76` | 20006 | 4 | `cs-100` | 150003 | 5 |
| `cs-53` | 70001 | 5 | `cs-77` | 110011 | 4 |  |  |  |
| `cs-54` | 30038 | 4 | `cs-78` | 120005 | 4 |  |  |  |
Buzhane'nin üretilen 17 bölümü 396 buzlu adaydan seçildi. Öğretici bölümlerden sonra 11–25 puanlık dört ara basamak var, gerisi 29'dan 70'e çıkıyor. Buz olmadan en fazla 9 puan alıyorlar:

| Kimlik | Seed | Kasa | Kimlik | Seed | Kasa | Kimlik | Seed | Kasa |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `cs-104` | 200099 | 2 | `cs-110` | 310004 | 3 | `cs-116` | 210005 | 3 |
| `cs-105` | 220000 | 3 | `cs-111` | 320000 | 3 | `cs-117` | 210007 | 3 |
| `cs-106` | 300065 | 2 | `cs-112` | 330015 | 3 | `cs-118` | 340003 | 4 |
| `cs-107` | 300116 | 2 | `cs-113` | 210010 | 3 | `cs-119` | 220011 | 3 |
| `cs-108` | 230000 | 3 | `cs-114` | 370002 | 4 | `cs-120` | 240002 | 4 |
| `cs-109` | 230019 | 3 | `cs-115` | 310006 | 3 |  |  |  |

## Yeni bölüm eklemek

1. `src/logic/levels.ts` içindeki `SOURCES` listesine yeni bir kayıt ekleyin: `id`, `name`, `bestMoves`, `map`. `bestMoves` için önce `0` yazın.
2. `npm test` çalıştırın. Test doğru `bestMoves` değerini gösterir. Bölüm çözülemiyorsa ya da sıra bozuluyorsa onu da söyler.
3. Gruptaki bölüm sayısı değiştiyse `CHAPTERS` listesini güncelleyin.
4. Bu sayfadaki tabloyu ve haritaları güncelleyin.

> [!WARNING]
> Bölüm kimliği (`cs-03` gibi) kayıtlı skorların anahtarıdır. Var olan bir bölümün kimliğini değiştirmeyin, yoksa oyuncuların skorları kaybolur.
