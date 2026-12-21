# Recording a movement for mocap (phone video)

The tracker (`track_pose.py`) only sees what the camera sees. A limb hidden behind an object or behind the body is guessed, and a wrong guess goes straight into the rig. Test 2026-12-21: a side-view deadlift where the barbell plate covered the legs. Knees, ankles and hands were under visibility 0.5 in 36-100 % of frames, and the rig's legs folded wrong. A clean walk clip on the same pipeline passed.

## One clip per movement
Run, jump and land, bend, sit and stand, turn, raise hands, pick up a thing, use a tool (hammer, saw or broom).

## Camera
- Phone on a stand or a stack of books. It never moves, zooms or follows.
- Landscape, 1080p, 30 or 60 fps. Daylight or a bright room. No backlight from a window behind you.
- Side view (90 degrees to the way you face or move) for run, jump, bend, sit, pick up and tool. Front view for raise hands and turn.
- Lens at hip height, 3-5 m away. The whole body stays in frame the whole time, with a little room above the head and below the feet.

## You
- Fitted clothes in a colour different from the wall and floor. No long coat or skirt, no bag.
- Barefoot or flat shoes on a plain floor, so the feet can be seen.
- The object you use (a box, a hammer) stays NEXT to you on the far side from the camera, never in front of your legs.
- Stand still for 1 second before and after the move. Do the move 2-3 times in one clip.
- Run and walk: in a straight line across the frame, or on a treadmill seen from the side.

## Licence
Only your own recordings, or clips whose licence allows this use. A clip of another person needs their consent. Videos stay out of git (private), only the numbers and the rig animation are kept.
