# Bölümler

30 özgün bölüm, en az itme sayısına göre kolaydan zora sıralı. Bütün bölümler bu proje için tasarlandı. Başka oyunlardan ya da hazır koleksiyonlardan bölüm alınmaz.

<StatGrid :items="[
  { label: 'Bölüm', value: 30, icon: 'grid-dots', tone: 'brand' },
  { label: 'En az itme aralığı', value: '1–32', icon: 'flask', tone: 'tip' },
]" />

## Gruplar

| Grup | Bölümler | En az itme | Kaynak |
| --- | --- | --- | --- |
| Isınma | 1–10 | 1–16 | Elle çizildi |
| Depo | 11–20 | 17–21 | Üretici, elle seçildi |
| Usta | 21–30 | 22–32 | Üretici, elle seçildi |

Çözülmemiş ilk üç bölüm her zaman açıktır. Takılan oyuncu bir bölümü atlayıp devam edebilir.

## Liste

Değerler çözücünün bulduğu çözümden geliyor: **En az itme** kesin en küçük değer. **Çözüm adımı** o çözümdeki toplam adım sayısı (yürümeler dahil), en kısa yol olmayabilir. **En az hamle** yürümeler dahil kesin en kısa çözüm, yıldızlar buna göre verilir.

| # | Kimlik | Ad | Boyut | Kasa | En az itme | Çözüm adımı | En az hamle | 3 yıldız | 2 yıldız |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | `cs-01` | First Push | 7×5 | 1 | 1 | 1 | 1 | ≤ 2 | ≤ 2 |
| 02 | `cs-02` | Both Ways | 8×5 | 2 | 2 | 3 | 3 | ≤ 4 | ≤ 5 |
| 03 | `cs-03` | Pillar | 7×5 | 2 | 4 | 23 | 23 | ≤ 26 | ≤ 35 |
| 04 | `cs-04` | Split Room | 8×6 | 2 | 5 | 34 | 19 | ≤ 21 | ≤ 29 |
| 05 | `cs-05` | Two Halls | 9×7 | 4 | 6 | 46 | 26 | ≤ 29 | ≤ 39 |
| 06 | `cs-06` | Side Door | 9×7 | 4 | 9 | 66 | 50 | ≤ 55 | ≤ 75 |
| 07 | `cs-07` | Crossroads | 9×7 | 3 | 10 | 50 | 42 | ≤ 47 | ≤ 63 |
| 08 | `cs-08` | Loading Bay | 8×7 | 3 | 10 | 55 | 50 | ≤ 55 | ≤ 75 |
| 09 | `cs-09` | Inner Court | 10×8 | 4 | 10 | 44 | 42 | ≤ 47 | ≤ 63 |
| 10 | `cs-10` | Tight Corner | 8×7 | 3 | 16 | 63 | 53 | ≤ 59 | ≤ 80 |
| 11 | `cs-11` | Side Shelf | 7×8 | 4 | 17 | 62 | 33 | ≤ 37 | ≤ 50 |
| 12 | `cs-12` | Corner Stack | 7×9 | 4 | 17 | 67 | 38 | ≤ 42 | ≤ 57 |
| 13 | `cs-13` | Three Doors | 9×9 | 4 | 18 | 45 | 38 | ≤ 42 | ≤ 57 |
| 14 | `cs-14` | Staircase | 8×10 | 4 | 18 | 66 | 48 | ≤ 53 | ≤ 72 |
| 15 | `cs-15` | Low Ceiling | 9×6 | 4 | 19 | 43 | 38 | ≤ 42 | ≤ 57 |
| 16 | `cs-16` | Drain Pipe | 7×9 | 3 | 19 | 65 | 42 | ≤ 47 | ≤ 63 |
| 17 | `cs-17` | Big Hall | 8×9 | 3 | 20 | 75 | 37 | ≤ 41 | ≤ 56 |
| 18 | `cs-18` | Middle Lane | 8×9 | 4 | 20 | 124 | 52 | ≤ 58 | ≤ 78 |
| 19 | `cs-19` | Narrow Neck | 7×10 | 4 | 21 | 57 | 43 | ≤ 48 | ≤ 65 |
| 20 | `cs-20` | Zigzag | 8×10 | 4 | 21 | 57 | 55 | ≤ 61 | ≤ 83 |
| 21 | `cs-21` | Top Shelf | 9×7 | 4 | 22 | 75 | 54 | ≤ 60 | ≤ 81 |
| 22 | `cs-22` | Long Way Down | 7×10 | 4 | 23 | 118 | 58 | ≤ 64 | ≤ 87 |
| 23 | `cs-23` | Switchyard | 9×10 | 3 | 24 | 131 | 48 | ≤ 53 | ≤ 72 |
| 24 | `cs-24` | Winding Stairs | 9×9 | 4 | 24 | 130 | 82 | ≤ 91 | ≤ 123 |
| 25 | `cs-25` | Open Floor | 10×8 | 4 | 26 | 117 | 61 | ≤ 68 | ≤ 92 |
| 26 | `cs-26` | Assembly Line | 10×9 | 3 | 27 | 121 | 53 | ≤ 59 | ≤ 80 |
| 27 | `cs-27` | The Bend | 9×8 | 3 | 28 | 112 | 72 | ≤ 80 | ≤ 108 |
| 28 | `cs-28` | Back Office | 8×10 | 4 | 31 | 117 | 81 | ≤ 90 | ≤ 122 |
| 29 | `cs-29` | Night Shift | 8×10 | 4 | 31 | 185 | 101 | ≤ 112 | ≤ 152 |
| 30 | `cs-30` | Last Delivery | 10×10 | 3 | 32 | 114 | 58 | ≤ 64 | ≤ 87 |

> [!NOTE]
> İtme sayısı zorluğun kaba bir ölçüsü. Asıl zorluk oynanarak anlaşılır. İlk grup kolay tarafta, zorluk [oynanarak ayarlanacak](/crate-shift/roadmap).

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
<summary>6. Side Door</summary>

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
<summary>7. Crossroads</summary>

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
<summary>8. Loading Bay</summary>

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
<summary>9. Inner Court</summary>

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
<summary>10. Tight Corner</summary>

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
<summary>11. Side Shelf</summary>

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
<summary>12. Corner Stack</summary>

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
<summary>13. Three Doors</summary>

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
<summary>14. Staircase</summary>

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
<summary>15. Low Ceiling</summary>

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
<summary>16. Drain Pipe</summary>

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
<summary>17. Big Hall</summary>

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
<summary>18. Middle Lane</summary>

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
<summary>19. Narrow Neck</summary>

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
<summary>20. Zigzag</summary>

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
<summary>21. Top Shelf</summary>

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
<summary>22. Long Way Down</summary>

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
<summary>23. Switchyard</summary>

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
<summary>25. Open Floor</summary>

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
<summary>26. Assembly Line</summary>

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
<summary>27. The Bend</summary>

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
<summary>28. Back Office</summary>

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
<summary>29. Night Shift</summary>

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
<summary>30. Last Delivery</summary>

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

## Tasarım kuralları

1. **Özgün olmalı:** Başka oyunlardan ya da hazır koleksiyonlardan bölüm alınmaz.
2. **Çözülebilir olmalı:** `levels.test.ts` her bölümü çözücüyle çözer ve çözümü oynatarak bölümün bittiğini kontrol eder.
3. **Sıralı olmalı:** Bölümler en az itme sayısına göre artan sırada durur. Test bunu da kontrol eder.
4. **Baştan bitmiş olmamalı** ve **benzersiz olmalı:** Aynı harita iki kez olamaz.

## Bölüm üreticisi

`tools/generate-levels.mjs` yeni aday bölümler bulur:

```bash
node games/crate-shift/tools/generate-levels.mjs 11 17 50
```

Sayılar sırasıyla seed, en az itme ve süre (saniye). Sonuç, en zordan kolaya sıralı JSON'dur.

1. **Rastgele oda:** 7–10 kare genişlik, birkaç duvar bloğu, 3 ya da 4 hedef.
2. **Geriye arama:** Çözülmüş tahtadan başlayıp kasalar hedeflerden geri çekilir. Ulaşılan en uzak durum, o odanın en çok itme isteyen başlangıcıdır.
3. **Temizlik:** Çözümün kullanmadığı çıkmazlar duvarla doldurulur.
4. **Ölçüler:** itme sayısı, çözümün kaç kez başka kasaya geçtiği (`switches`), zeminin kullanılan payı (`used`).

11–30 arası bölümler 11–16 numaralı seed'lerle bulunan 245 adaydan geldi. Boş alanı çok olanlar ve tek kasayı uzun uzun ittirenler ölçülerle elendi. Kalan 74 adaydan 20'si haritalara tek tek bakılarak seçildi.

> [!IMPORTANT]
> Ölçüler bir bölümün zor olduğunu gösterir, eğlenceli olduğunu göstermez. Üretilen bölüm oynanmadan bitmiş sayılmaz.

## Yeni bölüm eklemek

1. `src/logic/levels.ts` içindeki `SOURCES` listesine yeni bir kayıt ekleyin: `id`, `name`, `bestMoves`, `map`. `bestMoves` için önce `0` yazın.
2. `npm test` çalıştırın. Test doğru `bestMoves` değerini gösterir. Bölüm çözülemiyorsa ya da sıra bozuluyorsa onu da söyler.
3. Gruptaki bölüm sayısı değiştiyse `CHAPTERS` listesini güncelleyin.
4. Bu sayfadaki tabloyu ve haritaları güncelleyin.

> [!WARNING]
> Bölüm kimliği (`cs-03` gibi) kayıtlı skorların anahtarıdır. Var olan bir bölümün kimliğini değiştirmeyin, yoksa oyuncuların skorları kaybolur.
