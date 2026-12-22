# Bölümler

10 özgün bölüm, en az itme sayısına göre kolaydan zora sıralı. Bütün bölümler bu proje için tasarlandı. Başka oyunlardan ya da hazır koleksiyonlardan bölüm alınmaz.

<StatGrid :items="[
  { label: 'Bölüm', value: 10, icon: 'grid-dots', tone: 'brand' },
  { label: 'En az itme aralığı', value: '1–16', icon: 'flask', tone: 'tip' },
]" />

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

> [!NOTE]
> İtme sayısı zorluğun kaba bir ölçüsü. Asıl zorluk oynanarak anlaşılır. Bugünkü bölümler kolay tarafta, zorluk ayarı [yol haritasında](/crate-shift/roadmap).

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

## Tasarım kuralları

1. **Özgün olmalı:** Başka oyunlardan ya da hazır koleksiyonlardan bölüm alınmaz.
2. **Çözülebilir olmalı:** `levels.test.ts` her bölümü çözücüyle çözer ve çözümü oynatarak bölümün bittiğini kontrol eder.
3. **Sıralı olmalı:** Bölümler en az itme sayısına göre artan sırada durur. Test bunu da kontrol eder.
4. **Baştan bitmiş olmamalı** ve **benzersiz olmalı:** Aynı harita iki kez olamaz.

## Yeni bölüm eklemek

1. `src/logic/levels.ts` içindeki `SOURCES` listesine yeni bir kayıt ekleyin: `id`, `name`, `bestMoves`, `map`. `bestMoves` için önce `0` yazın.
2. `npm test` çalıştırın. Test doğru `bestMoves` değerini gösterir. Bölüm çözülemiyorsa ya da sıra bozuluyorsa onu da söyler.
3. Bu sayfadaki tabloyu ve haritaları güncelleyin.

> [!WARNING]
> Bölüm kimliği (`cs-03` gibi) kayıtlı skorların anahtarıdır. Var olan bir bölümün kimliğini değiştirmeyin, yoksa oyuncuların skorları kaybolur.
