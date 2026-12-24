# Bölümler

105 özgün bölüm, zorluk puanına göre kolaydan zora sıralı. Buzlu bölümler sonda kendi grubunda durur ve kolaydan yeniden başlar. Bütün bölümler bu proje için tasarlandı. Başka oyunlardan ya da hazır koleksiyonlardan bölüm alınmaz.

<StatGrid :items="[
  { label: 'Bölüm', value: 105, icon: 'grid-dots', tone: 'brand' },
  { label: 'Zorluk puanı', value: '1–94', icon: 'flask', tone: 'tip' },
]" />

## Gruplar

| Grup | Bölümler | Puan | Kaynak |
| --- | --- | --- | --- |
| Isınma | 1–15 | 1–11 | Elle çizilenler ve ilk üreticinin kolay kalanları |
| Depo | 16–30 | 12–27 | İlk üretici, elle seçildi (`cs-10` elle çizildi) |
| Usta | 31–55 | 27–42 | Yeni üretici, elle seçildi |
| Büyük Usta | 56–80 | 43–57 | Yeni üretici, elle seçildi |
| Efsane | 81–100 | 58–94 | Yeni üretici, elle seçildi |
| Buzhane | 101–105 | 2–36 | İlk üçü kuralı öğretir ve elle çizildi, son ikisi üreticiden |

Her grubun çözülmemiş ilk üç bölümü açıktır. Takılan oyuncu bir bölümü atlayabilir, iyi bir oyuncu doğrudan Usta, Büyük Usta ya da Efsane'den başlayabilir. Geliştirirken bütün bölümleri açmak için: [Kayıt](/crate-shift/technical#kayit).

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
| 32 | `cs-61` | Loose Plank | 7×7 | 4 | 28 | 10 | 14 | 15 | 39 | ≤ 43 | ≤ 59 |
| 33 | `cs-62` | Corner Shop | 7×7 | 4 | 29 | 14 | 10 | 19 | 67 | ≤ 74 | ≤ 101 |
| 34 | `cs-32` | Tool Room | 6×7 | 5 | 30 | 12 | 13 | 19 | 51 | ≤ 57 | ≤ 77 |
| 35 | `cs-63` | Paper Trail | 7×7 | 4 | 30 | 10 | 14 | 23 | 78 | ≤ 86 | ≤ 117 |
| 36 | `cs-64` | Dead Weight | 7×8 | 4 | 30 | 14 | 11 | 21 | 46 | ≤ 51 | ≤ 69 |
| 37 | `cs-65` | Back Alley | 7×7 | 4 | 32 | 14 | 12 | 22 | 60 | ≤ 66 | ≤ 90 |
| 38 | `cs-33` | Six Corners | 7×7 | 5 | 34 | 14 | 15 | 21 | 51 | ≤ 57 | ≤ 77 |
| 39 | `cs-66` | Coal Chute | 7×7 | 4 | 34 | 14 | 15 | 18 | 68 | ≤ 75 | ≤ 102 |
| 40 | `cs-67` | Second Shift | 7×6 | 4 | 34 | 14 | 15 | 20 | 73 | ≤ 81 | ≤ 110 |
| 41 | `cs-34` | Attic Stairs | 7×7 | 5 | 35 | 16 | 14 | 21 | 74 | ≤ 82 | ≤ 111 |
| 42 | `cs-68` | Cross Purpose | 7×7 | 4 | 35 | 14 | 16 | 19 | 71 | ≤ 79 | ≤ 107 |
| 43 | `cs-69` | Goods Lift | 7×7 | 4 | 36 | 14 | 16 | 22 | 68 | ≤ 75 | ≤ 102 |
| 44 | `cs-70` | Old Stairwell | 7×8 | 4 | 36 | 14 | 16 | 22 | 70 | ≤ 77 | ≤ 105 |
| 45 | `cs-35` | Side Pocket | 7×7 | 4 | 37 | 16 | 15 | 22 | 77 | ≤ 85 | ≤ 116 |
| 46 | `cs-71` | Packing Room | 8×7 | 4 | 37 | 16 | 15 | 22 | 79 | ≤ 87 | ≤ 119 |
| 47 | `cs-72` | Rusty Hinge | 8×7 | 5 | 37 | 16 | 15 | 24 | 80 | ≤ 88 | ≤ 120 |
| 48 | `cs-73` | Night Train | 7×8 | 4 | 38 | 18 | 13 | 27 | 70 | ≤ 77 | ≤ 105 |
| 49 | `cs-36` | Tea Break | 9×7 | 4 | 39 | 18 | 15 | 23 | 65 | ≤ 72 | ≤ 98 |
| 50 | `cs-74` | Side Track | 8×7 | 4 | 39 | 18 | 15 | 24 | 75 | ≤ 83 | ≤ 113 |
| 51 | `cs-75` | Double Shelf | 7×8 | 4 | 40 | 18 | 14 | 31 | 83 | ≤ 92 | ≤ 125 |
| 52 | `cs-37` | Hairpin | 7×9 | 4 | 41 | 18 | 16 | 26 | 86 | ≤ 95 | ≤ 129 |
| 53 | `cs-76` | Tin Roof | 7×7 | 4 | 41 | 20 | 14 | 26 | 88 | ≤ 97 | ≤ 132 |
| 54 | `cs-38` | Boiler Room | 7×8 | 4 | 42 | 18 | 17 | 27 | 100 | ≤ 110 | ≤ 150 |
| 55 | `cs-77` | Keystone | 7×8 | 4 | 42 | 22 | 13 | 26 | 69 | ≤ 76 | ≤ 104 |
| 56 | `cs-78` | Swap Shop | 8×7 | 4 | 43 | 18 | 18 | 26 | 99 | ≤ 109 | ≤ 149 |
| 57 | `cs-79` | Wrong Turn | 8×7 | 4 | 43 | 22 | 14 | 28 | 90 | ≤ 99 | ≤ 135 |
| 58 | `cs-80` | Fish Bone | 7×8 | 4 | 44 | 18 | 19 | 26 | 103 | ≤ 114 | ≤ 155 |
| 59 | `cs-81` | Trap Door | 7×8 | 5 | 44 | 20 | 17 | 28 | 78 | ≤ 86 | ≤ 117 |
| 60 | `cs-39` | Funnel | 8×9 | 4 | 45 | 20 | 16 | 36 | 126 | ≤ 139 | ≤ 189 |
| 61 | `cs-82` | Blind Corner | 9×8 | 5 | 46 | 22 | 16 | 30 | 89 | ≤ 98 | ≤ 134 |
| 62 | `cs-83` | Traffic Jam | 9×8 | 4 | 46 | 22 | 15 | 34 | 86 | ≤ 95 | ≤ 129 |
| 63 | `cs-40` | Spiral | 7×8 | 4 | 47 | 22 | 18 | 26 | 84 | ≤ 93 | ≤ 126 |
| 64 | `cs-84` | Slip Road | 7×8 | 5 | 47 | 20 | 19 | 30 | 102 | ≤ 113 | ≤ 153 |
| 65 | `cs-41` | Broken Steps | 8×8 | 4 | 49 | 16 | 25 | 31 | 93 | ≤ 103 | ≤ 140 |
| 66 | `cs-85` | Catacomb | 7×7 | 6 | 49 | 20 | 22 | 26 | 94 | ≤ 104 | ≤ 141 |
| 67 | `cs-86` | Log Jam | 7×9 | 4 | 49 | 24 | 17 | 30 | 82 | ≤ 91 | ≤ 123 |
| 68 | `cs-87` | Dry Dock | 8×8 | 5 | 49 | 24 | 17 | 32 | 93 | ≤ 103 | ≤ 140 |
| 69 | `cs-88` | Shell Game | 8×7 | 4 | 50 | 24 | 18 | 31 | 109 | ≤ 120 | ≤ 164 |
| 70 | `cs-42` | Short Fuse | 9×8 | 5 | 51 | 26 | 17 | 32 | 87 | ≤ 96 | ≤ 131 |
| 71 | `cs-89` | High Tide | 7×8 | 4 | 51 | 24 | 19 | 30 | 111 | ≤ 123 | ≤ 167 |
| 72 | `cs-43` | Twin Vaults | 8×7 | 4 | 52 | 26 | 18 | 32 | 97 | ≤ 107 | ≤ 146 |
| 73 | `cs-90` | Stone Garden | 8×9 | 4 | 52 | 28 | 16 | 33 | 102 | ≤ 113 | ≤ 153 |
| 74 | `cs-91` | Detour | 7×10 | 4 | 54 | 26 | 20 | 31 | 129 | ≤ 142 | ≤ 194 |
| 75 | `cs-92` | Watchtower | 7×7 | 4 | 55 | 26 | 20 | 37 | 143 | ≤ 158 | ≤ 215 |
| 76 | `cs-44` | Crooked House | 7×8 | 5 | 56 | 24 | 23 | 37 | 106 | ≤ 117 | ≤ 159 |
| 77 | `cs-93` | Tangle | 7×8 | 5 | 56 | 26 | 20 | 38 | 108 | ≤ 119 | ≤ 162 |
| 78 | `cs-94` | Pressure Point | 8×8 | 4 | 56 | 28 | 19 | 35 | 124 | ≤ 137 | ≤ 186 |
| 79 | `cs-45` | Bottleneck | 7×9 | 5 | 57 | 26 | 21 | 38 | 126 | ≤ 139 | ≤ 189 |
| 80 | `cs-95` | Labyrinth | 9×7 | 4 | 57 | 30 | 18 | 37 | 121 | ≤ 134 | ≤ 182 |
| 81 | `cs-46` | Full House | 9×7 | 6 | 58 | 28 | 21 | 35 | 100 | ≤ 110 | ≤ 150 |
| 82 | `cs-96` | Iron Gate | 7×9 | 5 | 60 | 28 | 22 | 38 | 159 | ≤ 175 | ≤ 239 |
| 83 | `cs-47` | Knot | 9×7 | 5 | 62 | 30 | 22 | 38 | 131 | ≤ 145 | ≤ 197 |
| 84 | `cs-48` | Long Shelf | 7×9 | 5 | 63 | 32 | 21 | 39 | 108 | ≤ 119 | ≤ 162 |
| 85 | `cs-49` | Cold Storage | 8×8 | 5 | 64 | 32 | 22 | 38 | 114 | ≤ 126 | ≤ 171 |
| 86 | `cs-97` | Domino | 8×8 | 4 | 64 | 34 | 20 | 38 | 119 | ≤ 131 | ≤ 179 |
| 87 | `cs-50` | Chimney | 8×7 | 5 | 65 | 30 | 24 | 42 | 122 | ≤ 135 | ≤ 183 |
| 88 | `cs-51` | Hourglass | 8×10 | 3 | 66 | 38 | 15 | 50 | 125 | ≤ 138 | ≤ 188 |
| 89 | `cs-98` | Checkmate | 8×8 | 5 | 67 | 32 | 24 | 42 | 152 | ≤ 168 | ≤ 228 |
| 90 | `cs-99` | Storm Cellar | 9×6 | 4 | 68 | 34 | 24 | 39 | 159 | ≤ 175 | ≤ 239 |
| 91 | `cs-52` | Lost Keys | 8×8 | 4 | 69 | 32 | 27 | 38 | 170 | ≤ 187 | ≤ 255 |
| 92 | `cs-53` | Ring Road | 8×8 | 5 | 71 | 38 | 21 | 49 | 153 | ≤ 169 | ≤ 230 |
| 93 | `cs-100` | Long Night | 7×9 | 5 | 71 | 36 | 23 | 46 | 133 | ≤ 147 | ≤ 200 |
| 94 | `cs-54` | Anchor | 9×8 | 4 | 72 | 36 | 24 | 46 | 148 | ≤ 163 | ≤ 222 |
| 95 | `cs-55` | Clockwork | 7×8 | 5 | 75 | 38 | 25 | 46 | 138 | ≤ 152 | ≤ 207 |
| 96 | `cs-56` | Hook | 8×10 | 4 | 75 | 42 | 19 | 54 | 146 | ≤ 161 | ≤ 219 |
| 97 | `cs-57` | Backstage | 8×7 | 5 | 76 | 40 | 25 | 45 | 167 | ≤ 184 | ≤ 251 |
| 98 | `cs-58` | Needle | 7×8 | 5 | 79 | 40 | 26 | 50 | 161 | ≤ 178 | ≤ 242 |
| 99 | `cs-59` | Double Bind | 8×10 | 5 | 86 | 50 | 22 | 55 | 167 | ≤ 184 | ≤ 251 |
| 100 | `cs-60` | Grand Finale | 8×9 | 5 | 94 | 56 | 22 | 62 | 175 | ≤ 193 | ≤ 263 |
| 101 | `cs-101` | First Slide | 9×5 | 1 | 2 | 0 | 1 | 2 | 5 | ≤ 6 | ≤ 8 |
| 102 | `cs-102` | Hard Stop | 8×7 | 1 | 2 | 0 | 1 | 2 | 6 | ≤ 7 | ≤ 9 |
| 103 | `cs-103` | Bumper | 9×6 | 2 | 3 | 0 | 2 | 3 | 13 | ≤ 15 | ≤ 20 |
| 104 | `cs-104` | Thin Ice | 7×8 | 2 | 29 | 18 | 6 | 19 | 64 | ≤ 71 | ≤ 96 |
| 105 | `cs-105` | Cold Feet | 7×8 | 3 | 36 | 19 | 11 | 22 | 101 | ≤ 112 | ≤ 152 |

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
<summary>104. Thin Ice</summary>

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
<summary>105. Cold Feet</summary>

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
Buzlu bölümler: `cs-104` seed 200099, 2 kasa; `cs-105` seed 220000, 3 kasa (217 adaydan).

## Yeni bölüm eklemek

1. `src/logic/levels.ts` içindeki `SOURCES` listesine yeni bir kayıt ekleyin: `id`, `name`, `bestMoves`, `map`. `bestMoves` için önce `0` yazın.
2. `npm test` çalıştırın. Test doğru `bestMoves` değerini gösterir. Bölüm çözülemiyorsa ya da sıra bozuluyorsa onu da söyler.
3. Gruptaki bölüm sayısı değiştiyse `CHAPTERS` listesini güncelleyin.
4. Bu sayfadaki tabloyu ve haritaları güncelleyin.

> [!WARNING]
> Bölüm kimliği (`cs-03` gibi) kayıtlı skorların anahtarıdır. Var olan bir bölümün kimliğini değiştirmeyin, yoksa oyuncuların skorları kaybolur.
