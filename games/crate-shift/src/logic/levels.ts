import { parseLevel, type Level } from './level.ts';

/**
 * Original Crate Shift levels, easiest first.
 * Levels 1 to 10 by id were drawn by hand, the rest come from tools/level-generator.ts and were
 * picked by eye. The order follows the score of tools/difficulty.ts; levels.test.ts checks it
 * and solves every level. Ids are the keys of saved scores, so they never change.
 * Do not add levels copied from other games or public collections.
 */
const SOURCES: readonly {
  id: string;
  name: string;
  /** Fewest moves that solve it. Checked by levels.test.ts; decides the stars. */
  bestMoves: number;
  map: string;
}[] = [
  {
    id: 'cs-01',
    name: 'First Push',
    bestMoves: 1,
    map: `
#######
#     #
# @$. #
#     #
#######`,
  },
  {
    id: 'cs-02',
    name: 'Both Ways',
    bestMoves: 3,
    map: `
########
#      #
# .$@$.#
#      #
########`,
  },
  {
    id: 'cs-03',
    name: 'Pillar',
    bestMoves: 23,
    map: `
#######
#.   .#
# $#$ #
#  @  #
#######`,
  },
  {
    id: 'cs-04',
    name: 'Split Room',
    bestMoves: 19,
    map: `
 #######
 #  #  #
## $ $ #
#@  #  #
# .  . #
########`,
  },
  {
    id: 'cs-05',
    name: 'Two Halls',
    bestMoves: 26,
    map: `
 ########
 #   #  #
## $  $ #
#  .#.  #
# $ #.$ #
#  .  @##
#########`,
  },
  {
    id: 'cs-07',
    name: 'Crossroads',
    bestMoves: 42,
    map: `
#########
#   .   #
# #$#$# #
#   @   #
# #$# # #
#.     .#
#########`,
  },
  {
    id: 'cs-08',
    name: 'Loading Bay',
    bestMoves: 50,
    map: `
########
#.  #  #
#.$ $  #
#. #$# #
#      #
### @  #
  ######`,
  },
  {
    id: 'cs-09',
    name: 'Inner Court',
    bestMoves: 42,
    map: `
##########
#        #
# $    $ #
## #..# ##
 # #..# #
## $  $ ##
#   @    #
##########`,
  },
  {
    id: 'cs-06',
    name: 'Side Door',
    bestMoves: 50,
    map: `
  #######
###  .  #
#  $#$# #
# .   $ #
## $#.  #
 #. @ ###
 ######`,
  },
  {
    id: 'cs-23',
    name: 'Switchyard',
    bestMoves: 48,
    map: `
#########
#       #
# $@$ # #
# $##   #
#   #   #
#   #   #
#       #
#    . ##
#    ..#
########`,
  },
  {
    id: 'cs-12',
    name: 'Corner Stack',
    bestMoves: 38,
    map: `
#######
#    .#
#  $$ #
#   $ #
#  #  #
# ... #
#   #$#
#    @#
#######`,
  },
  {
    id: 'cs-17',
    name: 'Big Hall',
    bestMoves: 37,
    map: `
#######
#     ##
#    $ #
#      #
#    $ #
# .#   #
#..#$###
#  #@#
######`,
  },
  {
    id: 'cs-22',
    name: 'Long Way Down',
    bestMoves: 58,
    map: `
#######
#    @#
# $$$$#
### # #
#     #
# .   #
#..#  #
#     #
#    .#
#######`,
  },
  {
    id: 'cs-27',
    name: 'The Bend',
    bestMoves: 72,
    map: `
     ####
######  #
#@$   $ #
###   $ #
#       #
#.   ####
#..  #
######`,
  },
  {
    id: 'cs-30',
    name: 'Last Delivery',
    bestMoves: 58,
    map: `
#######
#     ##
# $  $ #
#@$    #
#    # ###
#    #   #
#    ### #
#       .#
#      ..#
##########`,
  },
  {
    id: 'cs-18',
    name: 'Middle Lane',
    bestMoves: 52,
    map: `
#######
#  #  ##
# $# $ #
# $@$  #
#      #
#   .  #
#  ..###
#   .#
######`,
  },
  {
    id: 'cs-19',
    name: 'Narrow Neck',
    bestMoves: 43,
    map: `
  #####
###   #
#@$   #
###$$ #
  # $ #
###. ##
#  .  #
#  .  #
#.    #
#######`,
  },
  {
    id: 'cs-26',
    name: 'Assembly Line',
    bestMoves: 53,
    map: `
######
#    #####
# $ $@$  #
#    #   #
#      # #
#      . #
#      . #
#    # . #
##########`,
  },
  {
    id: 'cs-25',
    name: 'Open Floor',
    bestMoves: 61,
    map: `
##########
#        #
# $ $ #  #
# $$   ..#
###@   . #
  #      #
  #####.##
      ###`,
  },
  {
    id: 'cs-16',
    name: 'Drain Pipe',
    bestMoves: 42,
    map: `
#######
#.    #
####  #
  #   #
###$@ #
#  $$ #
#    ##
#..  #
######`,
  },
  {
    id: 'cs-29',
    name: 'Night Shift',
    bestMoves: 101,
    map: `
  ######
###    #
# $  $ #
#.#.$$ #
#.# @# #
#.# ## #
#    # #
#      #
#   #  #
########`,
  },
  {
    id: 'cs-10',
    name: 'Tight Corner',
    bestMoves: 53,
    map: `
  ######
  #    #
### $$ #
#  $ ###
# .. @#
#  . ##
#######`,
  },
  {
    id: 'cs-13',
    name: 'Three Doors',
    bestMoves: 38,
    map: `
 ########
 #   #  #
##$  #  #
#.   ## #
#.  #@# #
# # #$# #
# #$# $.#
#   .  ##
########`,
  },
  {
    id: 'cs-24',
    name: 'Winding Stairs',
    bestMoves: 82,
    map: `
   ######
 ###    #
 # $$#. #
## $ #  #
#   $@. #
#    #  #
# .  #  #
# . ##  #
#########`,
  },
  {
    id: 'cs-21',
    name: 'Top Shelf',
    bestMoves: 54,
    map: `
#####
#   ####
#   $@ ##
##$$$   #
 #  ..  #
 ###..###
   ####`,
  },
  {
    id: 'cs-20',
    name: 'Zigzag',
    bestMoves: 55,
    map: `
   #####
   #   #
#### . #
#.### ##
# ### #
# $ #.#
#   $.##
#  $ $@#
#    ###
######`,
  },
  {
    id: 'cs-14',
    name: 'Staircase',
    bestMoves: 48,
    map: `
######
#    ###
# $ .  #
#####  #
  #  $ #
###. $.#
#     $#
#  .  @#
#  #   #
########`,
  },
  {
    id: 'cs-11',
    name: 'Side Shelf',
    bestMoves: 33,
    map: `
#######
#     #
# $$..#
#   *##
#  #  #
##$#  #
 #+#  #
 ######`,
  },
  {
    id: 'cs-15',
    name: 'Low Ceiling',
    bestMoves: 38,
    map: `
#########
#   ..*@#
#  $* # #
##$  #  #
 #   #  #
 ########`,
  },
  {
    id: 'cs-28',
    name: 'Back Office',
    bestMoves: 81,
    map: `
########
#      #
#  $ $ #
####   #
#   #  #
#  .# ##
#   #$ #
#   .. #
# @$.  #
########`,
  },
  {
    id: 'cs-31',
    name: 'Small Cellar',
    bestMoves: 45,
    map: `
 #####
##  .##
#  $. #
# $.$ #
## $. #
 ##@###
  ###`,
  },
  {
    id: 'cs-32',
    name: 'Tool Room',
    bestMoves: 51,
    map: `
######
#  $.#
#.  ##
#$$. #
#@$$.#
#  #.#
######`,
  },
  {
    id: 'cs-33',
    name: 'Six Corners',
    bestMoves: 51,
    map: `
 ######
##.  .#
#@$ $ #
# *$ ##
##$   #
 #. . #
 ######`,
  },
  {
    id: 'cs-34',
    name: 'Attic Stairs',
    bestMoves: 74,
    map: `
#######
#. ##@#
# $.$ #
#  .$ #
# $*  #
# . ###
#####`,
  },
  {
    id: 'cs-35',
    name: 'Side Pocket',
    bestMoves: 77,
    map: `
    ###
#####@#
# . $ #
#   #.#
#  $$ #
#  .$.#
#######`,
  },
  {
    id: 'cs-36',
    name: 'Tea Break',
    bestMoves: 65,
    map: `
 #####
##   ####
#@$.* . #
### $ $ #
 #  . ###
 #    #
 ######`,
  },
  {
    id: 'cs-37',
    name: 'Hairpin',
    bestMoves: 86,
    map: `
  ###
 ##@###
 # $  #
##. # #
# .$ *#
#  $  #
#   ###
##. #
 ####`,
  },
  {
    id: 'cs-38',
    name: 'Boiler Room',
    bestMoves: 100,
    map: `
  #####
###   #
#.  # #
#  $  #
#  $  #
###$*##
 #@ ..#
 ######`,
  },
  {
    id: 'cs-39',
    name: 'Funnel',
    bestMoves: 126,
    map: `
########
#@.    #
#*   . #
# $##. #
#  $  ##
##  ###
# $ #
#   #
#####`,
  },
  {
    id: 'cs-40',
    name: 'Spiral',
    bestMoves: 84,
    map: `
  #####
  #   #
### # #
#@$.$ #
## * .#
# .$  #
#   ###
#####`,
  },
  {
    id: 'cs-41',
    name: 'Broken Steps',
    bestMoves: 93,
    map: `
######
#  #.#
#  $ ##
# $ $ ##
##    .#
 ###$. #
   #@#.#
   #####`,
  },
  {
    id: 'cs-42',
    name: 'Short Fuse',
    bestMoves: 87,
    map: `
########
#   ##+#
#    #$##
### .$. #
 ##$$$. #
 #  .  ##
 #   ###
 #####`,
  },
  {
    id: 'cs-43',
    name: 'Twin Vaults',
    bestMoves: 97,
    map: `
  ######
###   .#
#    # #
#   .$ #
###$.$*#
  #  #@#
  ######`,
  },
  {
    id: 'cs-44',
    name: 'Crooked House',
    bestMoves: 106,
    map: `
####
#  ####
#   $ #
#. $. #
## *$ #
 #$+ ##
 # . #
 #####`,
  },
  {
    id: 'cs-45',
    name: 'Bottleneck',
    bestMoves: 126,
    map: `
 #####
##.. #
# $  #
#. $ ##
# *#$@#
#  .$ #
##  ###
 #  #
 ####`,
  },
  {
    id: 'cs-46',
    name: 'Full House',
    bestMoves: 100,
    map: `
########
# $.   #
#   $. #
## *  ###
# .$#.$@#
#    $.##
########`,
  },
  {
    id: 'cs-47',
    name: 'Knot',
    bestMoves: 131,
    map: `
#######
#   . ###
# .$  #@#
#  # $  #
##.$ *$ #
 ## . ###
  #####`,
  },
  {
    id: 'cs-48',
    name: 'Long Shelf',
    bestMoves: 108,
    map: `
######
#@#  ##
# $.  #
# # $.#
# ##$.#
#*  $ #
#    .#
###   #
  #####`,
  },
  {
    id: 'cs-49',
    name: 'Cold Storage',
    bestMoves: 114,
    map: `
 ######
 #+#  ##
 #$ *. #
## #$$ #
#    $.#
#   #. #
#####  #
    ####`,
  },
  {
    id: 'cs-50',
    name: 'Chimney',
    bestMoves: 122,
    map: `
####
#  #####
#  $   #
#.  $  #
#$# #$##
# .. *+#
########`,
  },
  {
    id: 'cs-51',
    name: 'Hourglass',
    bestMoves: 125,
    map: `
 ###
##@##
#.$ ###
#  $  #
##    #
### ####
# $    #
#    . #
#####. #
    ####`,
  },
  {
    id: 'cs-52',
    name: 'Lost Keys',
    bestMoves: 170,
    map: `
########
#   #  #
# # $  #
# . $ .#
##$#.# #
#@ $.  #
###  ###
  ####`,
  },
  {
    id: 'cs-53',
    name: 'Ring Road',
    bestMoves: 153,
    map: `
########
#  #.. #
#      #
# #$.$##
#  $ $@#
# ##*# #
#.##   #
########`,
  },
  {
    id: 'cs-54',
    name: 'Anchor',
    bestMoves: 148,
    map: `
#####
#   #####
# .$    #
##.#$*. #
#@$   ###
###   #
  #  ##
  ####`,
  },
  {
    id: 'cs-55',
    name: 'Clockwork',
    bestMoves: 138,
    map: `
####
#  ####
# .   #
#$$ . #
#   ###
#.* $@#
#  $.##
######`,
  },
  {
    id: 'cs-56',
    name: 'Hook',
    bestMoves: 146,
    map: `
 #####
 #@  ##
 #*   #
##.$  #
#..####
#     ##
# $ $  #
####   #
   ##  #
    ####`,
  },
  {
    id: 'cs-57',
    name: 'Backstage',
    bestMoves: 167,
    map: `
#####
#  .####
#  $.$ #
###$.  #
#@  $* #
#  .  ##
#######`,
  },
  {
    id: 'cs-58',
    name: 'Needle',
    bestMoves: 161,
    map: `
#####
#@. #
#$. ###
# $$  #
# $.  #
#. $###
# . #
#####`,
  },
  {
    id: 'cs-59',
    name: 'Double Bind',
    bestMoves: 167,
    map: `
  ####
### .##
# . $@#
#$ $ ###
#. ##  #
## # * #
#    $.#
#      #
#####  #
    ####`,
  },
  {
    id: 'cs-60',
    name: 'Grand Finale',
    bestMoves: 175,
    map: `
 ####
 #@ ####
##$*$. #
# .$. .#
#   $ ##
#####  #
#      #
#     ##
#######`,
  },
];

export interface LevelInfo {
  readonly id: string;
  readonly name: string;
  readonly bestMoves: number;
  readonly level: Level;
}

export const LEVELS: readonly LevelInfo[] = SOURCES.map((s) => {
  try {
    return { id: s.id, name: s.name, bestMoves: s.bestMoves, level: parseLevel(s.map) };
  } catch (error) {
    throw new Error(`Level ${s.id}: ${(error as Error).message}`, { cause: error });
  }
});

export type ChapterId = 'warmUp' | 'warehouse' | 'expert' | 'legend';

/** Groups of levels in the list, in order. */
export const CHAPTERS: readonly { readonly id: ChapterId; readonly count: number }[] = [
  { id: 'warmUp', count: 15 },
  { id: 'warehouse', count: 15 },
  { id: 'expert', count: 15 },
  { id: 'legend', count: 15 },
];
