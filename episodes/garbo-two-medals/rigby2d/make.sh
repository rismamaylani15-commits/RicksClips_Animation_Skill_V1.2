#!/bin/bash
# fresh rig + IK + all nine animations, then a validation
set -e; cd "$(dirname "$0")"; R="node /home/user/rismamaylani15-commits/rigby2d/bin/rigby.js"
node build_rig.mjs
for s in l r; do $R call add_constraint --path garbo.rigby --type ik --name ik_foot_$s --bones "[\"thigh_$s\",\"shin_$s\"]" --target ik_foot_$s --settings "{\"bendPositive\":false,\"softness\":6}" >/dev/null
  $R call add_constraint --path garbo.rigby --type ik --name ik_hand_$s --bones "[\"upperarm_$s\",\"forearm_$s\"]" --target ik_hand_$s --settings "{\"softness\":6}" >/dev/null; done
node anims.mjs garbo.rigby
$R validate garbo.rigby | tail -2
