import { parseLevel, type Level } from './level.ts';

/**
 * Original Crate Shift levels, easiest first.
 * Every level is checked by the solver in levels.test.ts.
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
