import { parseLevel, type Level } from './level.ts';

/**
 * Original Crate Shift levels, easiest first.
 * Every level is checked by the solver in levels.test.ts.
 * Do not add levels copied from other games or public collections.
 */
const SOURCES: readonly { id: string; name: string; map: string }[] = [
  {
    id: 'cs-01',
    name: 'First Push',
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
  readonly level: Level;
}

export const LEVELS: readonly LevelInfo[] = SOURCES.map((s) => {
  try {
    return { id: s.id, name: s.name, level: parseLevel(s.map) };
  } catch (error) {
    throw new Error(`Level ${s.id}: ${(error as Error).message}`, { cause: error });
  }
});
