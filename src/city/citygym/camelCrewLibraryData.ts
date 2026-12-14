export type WorkoutCategoryId =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'glutes'
  | 'abs'
  | 'cardio'
  | 'functional'
  | 'stretching'
  | 'yoga';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type WorkoutGoal =
  | 'Strength'
  | 'Muscle Building'
  | 'Fat Loss'
  | 'Cardio & Endurance'
  | 'Mobility & Flexibility'
  | 'Active Recovery';

export type ExerciseAnimKind =
  | 'press'
  | 'pull'
  | 'curl'
  | 'squat'
  | 'hinge'
  | 'core'
  | 'cardio-run'
  | 'cardio-cycle'
  | 'cardio-jump'
  | 'functional'
  | 'stretch'
  | 'yoga';

export interface CamelCrewExercise {
  id: string;
  name: string;
  category: WorkoutCategoryId;
  equipment: string;
  machineId: string;
  targetMuscles: string[];
  difficulty: DifficultyLevel;
  goals: WorkoutGoal[];
  sets: number;
  reps: string;
  restSec: number;
  weighted: boolean;
  defaultWeightKg: number;
  animKind: ExerciseAnimKind;
  steps: string[];
  postureAndBreathing: string;
  commonMistakes: string[];
}

export interface KhalidProgram {
  id: string;
  name: string;
  goal: WorkoutGoal;
  level: DifficultyLevel;
  durationMin: number;
  equipmentFocus: 'Full Gym' | 'Dumbbells & Bench' | 'Bodyweight & Mat' | 'Cardio & Functional';
  warmupIds: string[];
  mainIds: string[];
  cooldownIds: string[];
  khalidNote: string;
}

export interface CompletedWorkoutLog {
  id: string;
  dateISO: string;
  title: string;
  category: WorkoutCategoryId | 'program' | 'custom';
  exerciseIds: string[];
  setsCompleted: number;
  repsSummary: string;
  weightKg: number;
  durationSec: number;
}

export interface CustomRoutine {
  id: string;
  name: string;
  goal: WorkoutGoal;
  exerciseIds: string[];
  updatedAt: string;
}

export interface CamelCrewTrackerState {
  logs: CompletedWorkoutLog[];
  favoriteExerciseIds: string[];
  customRoutines: CustomRoutine[];
  todayPlannedIds: string[];
}

export const WORKOUT_CATEGORIES: {
  id: WorkoutCategoryId;
  letter: string;
  label: string;
  icon: string;
  accent: string;
}[] = [
  { id: 'chest', letter: 'A', label: 'Chest', icon: '🏋️‍♀️', accent: '#DFC088' },
  { id: 'back', letter: 'B', label: 'Back', icon: '💪', accent: '#75BDF5' },
  { id: 'shoulders', letter: 'C', label: 'Shoulders', icon: '✨', accent: '#CDBBFF' },
  { id: 'biceps', letter: 'D', label: 'Biceps', icon: '💥', accent: '#FF9FCB' },
  { id: 'triceps', letter: 'E', label: 'Triceps', icon: '⚡', accent: '#F2B880' },
  { id: 'legs', letter: 'F', label: 'Legs', icon: '🦵', accent: '#7CE0B8' },
  { id: 'glutes', letter: 'G', label: 'Glutes', icon: '🍑', accent: '#FF85B8' },
  { id: 'abs', letter: 'H', label: 'Abs & Core', icon: '🔥', accent: '#FFD166' },
  { id: 'cardio', letter: 'I', label: 'Cardio', icon: '🏃‍♀️', accent: '#5BA4E6' },
  { id: 'functional', letter: 'J', label: 'Functional Training', icon: '⛓️', accent: '#9B82E8' },
  { id: 'stretching', letter: 'K', label: 'Stretching & Mobility', icon: '🌿', accent: '#58C482' },
  { id: 'yoga', letter: 'L', label: 'Yoga & Recovery', icon: '🧘‍♀️', accent: '#A8D8FF' },
];

type RawEx = [
  name: string,
  equipment: string,
  machineId: string,
  muscles: string[],
  difficulty: DifficultyLevel,
  sets: number,
  reps: string,
  restSec: number,
  weightKg: number,
  animKind: ExerciseAnimKind,
  cue: string,
  mistake: string
];

function slug(cat: WorkoutCategoryId, name: string): string {
  return `${cat}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
}

function buildCategory(
  category: WorkoutCategoryId,
  defaultGoals: WorkoutGoal[],
  items: RawEx[]
): CamelCrewExercise[] {
  return items.map(
    ([name, equipment, machineId, targetMuscles, difficulty, sets, reps, restSec, defaultWeightKg, animKind, cue, mistake]) => ({
      id: slug(category, name),
      name,
      category,
      equipment,
      machineId,
      targetMuscles,
      difficulty,
      goals: defaultGoals,
      sets,
      reps,
      restSec,
      weighted: defaultWeightKg > 0,
      defaultWeightKg,
      animKind,
      steps: [
        `Set up safely at the ${equipment} and adjust weight, seat height, or stance before starting.`,
        `Engage your core, align your joints smoothly, and perform ${name} through a full controlled range of motion.`,
        `${cue} Pause briefly at peak contraction, then return slowly with control.`,
      ],
      postureAndBreathing:
        category === 'stretching' || category === 'yoga'
          ? 'Keep your spine long and shoulders relaxed. Inhale deeply through the nose and exhale slowly to deepen into the position.'
          : 'Maintain a neutral spine and braced core. Inhale on the lowering/eccentric phase and exhale steadily during exertion.',
      commonMistakes: [
        mistake,
        'Rushing repetitions using momentum instead of controlled muscular tension.',
        'Holding your breath or letting your shoulders shrug toward your ears.',
      ],
    })
  );
}

export const CAMEL_CREW_EXERCISES: CamelCrewExercise[] = [
  // A. CHEST (10)
  ...buildCategory('chest', ['Strength', 'Muscle Building'], [
    ['Barbell Bench Press', 'Workout Bench & Barbell', 'workout-bench', ['Mid Chest', 'Front Delts', 'Triceps'], 'Intermediate', 4, '8–10', 90, 30, 'press', 'Lower the bar smoothly to mid-chest and drive upward evenly.', 'Bouncing the bar off the chest or flaring elbows 90°.'],
    ['Incline Bench Press', 'Incline Bench & Barbell', 'workout-bench', ['Upper Chest', 'Shoulders', 'Triceps'], 'Intermediate', 3, '8–12', 75, 25, 'press', 'Set bench to 30° and press toward your upper chest line.', 'Setting incline too steep so front delts take over.'],
    ['Decline Bench Press', 'Decline Bench & Barbell', 'workout-bench', ['Lower Chest', 'Triceps'], 'Intermediate', 3, '10–12', 75, 25, 'press', 'Secure legs firmly and lower smoothly toward lower sternum.', 'Lifting hips off the bench during the push.'],
    ['Dumbbell Bench Press', 'Dumbbells & Bench', 'adjustable-dumbbells', ['Chest', 'Stabilizers', 'Triceps'], 'Beginner', 3, '10–12', 75, 10, 'press', 'Keep wrists stacked directly above elbows throughout.', 'Clanking dumbbells together aggressively at the top.'],
    ['Incline Dumbbell Fly', 'Dumbbells & Incline Bench', 'adjustable-dumbbells', ['Upper Chest', 'Inner Chest'], 'Intermediate', 3, '12–15', 60, 6, 'press', 'Hold a soft elbow bend and open arms in a wide hugging arc.', 'Over-stretching shoulders past torso level.'],
    ['Cable Chest Fly', 'Cable Crossover Machine', 'cable-crossover', ['Inner Chest', 'Pectorals'], 'Beginner', 3, '12–15', 60, 12, 'press', 'Step forward into a staggered stance and squeeze hands together.', 'Bending elbows into a press instead of keeping a fly arc.'],
    ['Pec Deck Fly', 'Pec Deck Machine', 'pec-deck', ['Chest', 'Anterior Delts'], 'Beginner', 3, '12–15', 60, 20, 'press', 'Keep back glued to the pad and bring forearms together gently.', 'Letting the weight stack slam on the return.'],
    ['Push-Ups', 'Exercise Mat', 'exercise-mats', ['Chest', 'Core', 'Triceps'], 'Beginner', 3, '10–15', 60, 0, 'press', 'Keep a straight line from head to heels as chest nears floor.', 'Letting hips sag or flaring elbows wide.'],
    ['Chest Press Machine', 'Chest Press Machine', 'chest-press', ['Chest', 'Triceps'], 'Beginner', 3, '10–12', 60, 25, 'press', 'Adjust seat so handles align with mid-chest and press smoothly.', 'Locking out elbows hard at full extension.'],
    ['Dumbbell Pullover', 'Dumbbell & Bench', 'dumbbell-rack', ['Upper Chest', 'Lats', 'Serratus'], 'Intermediate', 3, '12', 60, 10, 'press', 'Arc the dumbbell behind your head with ribs tucked down.', 'Over-arching the lower back off the bench.'],
  ]),

  // B. BACK (10)
  ...buildCategory('back', ['Strength', 'Muscle Building'], [
    ['Lat Pulldown', 'Lat Pulldown Machine', 'lat-pulldown', ['Lats', 'Upper Back', 'Biceps'], 'Beginner', 3, '10–12', 75, 25, 'pull', 'Drive elbows straight down toward your ribs with chest tall.', 'Leaning far back and using body weight to yank the bar.'],
    ['Wide-Grip Lat Pulldown', 'Lat Pulldown Machine', 'lat-pulldown', ['Outer Lats', 'Teres Major'], 'Intermediate', 3, '10–12', 75, 25, 'pull', 'Grip just outside shoulders and pull bar smoothly to collarbone.', 'Pulling behind the neck or shrugging shoulders up.'],
    ['Seated Cable Row', 'Seated Cable Row', 'seated-cable-row', ['Mid Back', 'Rhomboids', 'Lats'], 'Beginner', 3, '10–12', 75, 25, 'pull', 'Squeeze shoulder blades together as handle meets lower ribs.', 'Rounding the lower back or swinging torso back and forth.'],
    ['Bent-Over Barbell Row', 'Barbell & Plates', 'barbells-plates', ['Lats', 'Mid Back', 'Rear Delts'], 'Intermediate', 4, '8–10', 90, 25, 'pull', 'Hinge to 45° with flat back and row bar to belly button.', 'Standing too upright or jerking with the lower back.'],
    ['Single-Arm Dumbbell Row', 'Dumbbells & Bench', 'dumbbell-rack', ['Lats', 'Mid Back', 'Core'], 'Beginner', 3, '10–12 / side', 60, 10, 'pull', 'Pull dumbbell back toward your hip pocket, not straight up.', 'Twisting your torso open to lift heavier weight.'],
    ['T-Bar Row', 'Barbell & Plates', 'barbells-plates', ['Mid Back', 'Traps', 'Lats'], 'Intermediate', 3, '8–12', 75, 25, 'pull', 'Brace core tightly and squeeze shoulder blades at top of pull.', 'Rounding thoracic spine under load.'],
    ['Assisted Pull-Ups', 'Assisted Pull-Up & Dip', 'assisted-pullup-dip', ['Lats', 'Upper Back', 'Biceps'], 'Beginner', 3, '8–12', 75, 20, 'pull', 'Choose comfortable counterweight and pull chin cleanly over bar.', 'Dropping quickly without controlling the descent.'],
    ['Pull-Ups', 'Pull-Up Bars', 'pullup-bars', ['Lats', 'Biceps', 'Core'], 'Advanced', 3, '6–10', 90, 0, 'pull', 'Start from active dead hang and lead with your chest toward bar.', 'Kipping legs or stopping halfway down.'],
    ['Straight-Arm Pulldown', 'Cable Crossover Machine', 'cable-crossover', ['Lats', 'Core'], 'Beginner', 3, '12–15', 60, 15, 'pull', 'Keep arms nearly straight and sweep bar down to thighs.', 'Bending elbows into a tricep pushdown.'],
    ['Back Extensions', 'Exercise Mat / Bench', 'workout-bench', ['Lower Back', 'Glutes', 'Hamstrings'], 'Beginner', 3, '12–15', 60, 0, 'hinge', 'Lift smoothly until torso is neutral in line with hips.', 'Hyperextending high past neutral spine.'],
  ]),

  // C. SHOULDERS (9)
  ...buildCategory('shoulders', ['Strength', 'Muscle Building'], [
    ['Shoulder Press', 'Shoulder Press Machine', 'shoulder-press', ['Front Delts', 'Side Delts', 'Triceps'], 'Beginner', 3, '10–12', 75, 20, 'press', 'Press handles smoothly overhead while keeping ribs down.', 'Arching lower back away from the seat pad.'],
    ['Dumbbell Shoulder Press', 'Dumbbells & Bench', 'adjustable-dumbbells', ['Deltoids', 'Triceps'], 'Beginner', 3, '10–12', 75, 8, 'press', 'Keep elbows slightly forward (~30°) in the scapular plane.', 'Flaring elbows straight back or shrugging traps.'],
    ['Arnold Press', 'Dumbbells & Bench', 'adjustable-dumbbells', ['Front Delts', 'Side Delts'], 'Intermediate', 3, '10–12', 75, 7, 'press', 'Rotate palms smoothly from facing you to forward as you press.', 'Using excessive momentum from the hips.'],
    ['Lateral Raises', 'Dumbbell Rack', 'dumbbell-rack', ['Side Delts'], 'Beginner', 3, '12–15', 60, 4, 'curl', 'Lead softly with elbows up to shoulder height, not higher.', 'Swinging torso or lifting weights way above shoulder level.'],
    ['Front Raises', 'Dumbbell Rack', 'dumbbell-rack', ['Front Delts'], 'Beginner', 3, '12–15', 60, 4, 'curl', 'Raise dumbbells smoothly to eye height with soft elbows.', 'Leaning backward to swing the weights upward.'],
    ['Rear Delt Fly', 'Dumbbells & Bench', 'adjustable-dumbbells', ['Rear Delts', 'Upper Back'], 'Beginner', 3, '12–15', 60, 4, 'pull', 'Hinge forward with flat back and sweep weights wide.', 'Pinching traps upward instead of targeting rear shoulders.'],
    ['Face Pulls', 'Cable Crossover Machine', 'cable-crossover', ['Rear Delts', 'Rotator Cuff'], 'Beginner', 3, '15', 60, 12, 'pull', 'Pull rope toward forehead while externally rotating hands.', 'Using too much weight so posture collapses forward.'],
    ['Upright Rows', 'Barbell / Dumbbells', 'barbells-plates', ['Side Delts', 'Upper Traps'], 'Intermediate', 3, '10–12', 60, 15, 'pull', 'Use shoulder-width grip and lift elbows just to chest height.', 'Using a narrow grip that pinches shoulder joints.'],
    ['Reverse Pec Deck', 'Pec Deck Machine', 'pec-deck', ['Rear Delts', 'Rhomboids'], 'Beginner', 3, '12–15', 60, 15, 'pull', 'Sit facing the pad and sweep handles wide with steady control.', 'Shrugging shoulders up toward ears during the squeeze.'],
  ]),

  // D. BICEPS (7)
  ...buildCategory('biceps', ['Strength', 'Muscle Building'], [
    ['Barbell Bicep Curls', 'Barbell & Plates', 'barbells-plates', ['Biceps', 'Forearms'], 'Beginner', 3, '10–12', 60, 15, 'curl', 'Pin elbows softly by your sides and curl with smooth control.', 'Swinging lower back to heave the barbell upward.'],
    ['Dumbbell Curls', 'Dumbbell Rack', 'dumbbell-rack', ['Biceps'], 'Beginner', 3, '10–12', 60, 6, 'curl', 'Supinate palms upward as you curl and lower slowly for 2 seconds.', 'Letting elbows drift far forward on every rep.'],
    ['Hammer Curls', 'Dumbbell Rack', 'dumbbell-rack', ['Brachialis', 'Biceps', 'Forearms'], 'Beginner', 3, '10–12', 60, 7, 'curl', 'Keep neutral thumbs-up grip throughout the curl.', 'Dropping weights quickly without eccentric control.'],
    ['Preacher Curls', 'Dumbbells & Bench', 'workout-bench', ['Short Head Biceps'], 'Intermediate', 3, '10–12', 60, 6, 'curl', 'Rest upper arms flush against angled pad and squeeze at top.', 'Hyperextending elbows aggressively at the bottom.'],
    ['Concentration Curls', 'Dumbbells & Bench', 'adjustable-dumbbells', ['Biceps Peak'], 'Beginner', 3, '12 / arm', 45, 5, 'curl', 'Brace elbow against inner thigh for strict zero-swing isolation.', 'Lifting shoulder up to help finish the curl.'],
    ['Cable Curls', 'Cable Crossover Machine', 'cable-crossover', ['Biceps'], 'Beginner', 3, '12–15', 60, 12, 'curl', 'Enjoy constant cable tension from bottom stretch to top squeeze.', 'Stepping too close so cable loses vertical tension.'],
    ['Incline Dumbbell Curls', 'Incline Bench & Dumbbells', 'adjustable-dumbbells', ['Long Head Biceps'], 'Intermediate', 3, '10–12', 60, 5, 'curl', 'Let arms hang straight behind torso on 45° incline for full stretch.', 'Pulling elbows forward during the curl.'],
  ]),

  // E. TRICEPS (7)
  ...buildCategory('triceps', ['Strength', 'Muscle Building'], [
    ['Tricep Pushdowns', 'Cable Crossover Machine', 'cable-crossover', ['Triceps'], 'Beginner', 3, '12–15', 60, 15, 'press', 'Keep elbows glued to ribs and press bar cleanly down.', 'Leaning body weight over the bar or flaring elbows.'],
    ['Rope Pushdowns', 'Cable Crossover Machine', 'cable-crossover', ['Lateral Triceps'], 'Beginner', 3, '12–15', 60, 12, 'press', 'Spread rope ends apart gently at the bottom lockout.', 'Letting wrists bend backward during extension.'],
    ['Overhead Tricep Extensions', 'Dumbbell / Cable', 'adjustable-dumbbells', ['Long Head Triceps'], 'Intermediate', 3, '10–12', 60, 8, 'press', 'Keep elbows pointing forward while lowering behind head.', 'Flaring elbows wide or overarching lower back.'],
    ['Skull Crushers', 'Workout Bench & Barbell', 'workout-bench', ['Triceps'], 'Intermediate', 3, '10–12', 75, 15, 'press', 'Hinge only at elbows to lower bar softly toward upper forehead.', 'Dropping elbows toward hips mid-rep.'],
    ['Close-Grip Bench Press', 'Workout Bench & Barbell', 'workout-bench', ['Triceps', 'Inner Chest'], 'Intermediate', 3, '8–10', 75, 25, 'press', 'Grip shoulder-width (not touching) and tuck elbows smoothly.', 'Placing hands too close so wrists strain awkwardly.'],
    ['Bench Dips', 'Adjustable Workout Bench', 'workout-bench', ['Triceps', 'Front Delts'], 'Beginner', 3, '10–15', 60, 0, 'press', 'Keep back close to bench edge and lower to 90° elbow bend.', 'Dropping too deep and rolling shoulders forward.'],
    ['Tricep Kickbacks', 'Dumbbell Rack', 'dumbbell-rack', ['Triceps'], 'Beginner', 3, '12–15 / arm', 45, 4, 'press', 'Lock upper arm parallel to floor and extend forearm straight back.', 'Swinging the dumbbell like a pendulum.'],
  ]),

  // F. LEGS (12)
  ...buildCategory('legs', ['Strength', 'Muscle Building'], [
    ['Barbell Squats', 'Squat Rack', 'squat-rack', ['Quads', 'Glutes', 'Core'], 'Intermediate', 4, '8–10', 90, 35, 'squat', 'Sit hips down between heels while tracking knees over toes.', 'Letting knees cave inward or heels lift off the floor.'],
    ['Goblet Squats', 'Dumbbells / Kettlebell', 'kettlebells', ['Quads', 'Glutes', 'Core'], 'Beginner', 3, '12', 60, 10, 'squat', 'Hold weight close to chest and keep torso tall and balanced.', 'Rounding upper back forward at bottom of squat.'],
    ['Leg Press', 'Leg Press Machine', 'leg-press', ['Quads', 'Glutes'], 'Beginner', 4, '10–12', 90, 60, 'squat', 'Press evenly through mid-foot and keep lower back flat on pad.', 'Locking knees completely straight or letting hips curl off seat.'],
    ['Leg Extensions', 'Leg Extension Machine', 'leg-extension', ['Quadriceps'], 'Beginner', 3, '12–15', 60, 25, 'squat', 'Align knee joint with machine pivot and pause 1s at top.', 'Kicking the pad up with sudden jerky momentum.'],
    ['Leg Curls', 'Leg Curl Machine', 'leg-curl', ['Hamstrings'], 'Beginner', 3, '12–15', 60, 22, 'hinge', 'Keep hips pressed gently into pad while curling heels smoothly.', 'Lifting hips off the bench to heave weight.'],
    ['Romanian Deadlifts', 'Barbell / Dumbbells', 'barbells-plates', ['Hamstrings', 'Glutes'], 'Intermediate', 3, '10–12', 75, 25, 'hinge', 'Push hips straight backward with soft knees until hamstring stretch.', 'Rounding lower back or squatting instead of hinging.'],
    ['Walking Lunges', 'Dumbbells & Open Lane', 'adjustable-dumbbells', ['Quads', 'Glutes', 'Balance'], 'Beginner', 3, '10 / leg', 60, 6, 'squat', 'Step comfortably long and lower back knee gently toward floor.', 'Taking tiny steps that overload the front knee.'],
    ['Bulgarian Split Squats', 'Bench & Dumbbells', 'workout-bench', ['Quads', 'Glutes'], 'Intermediate', 3, '8–10 / leg', 75, 8, 'squat', 'Lean torso slightly forward and drive up through front heel.', 'Balancing on a tightrope stance instead of hip-width.'],
    ['Hip Thrusts', 'Hip Thrust Bench', 'hip-thrust-bench', ['Glutes', 'Hamstrings'], 'Beginner', 4, '10–12', 75, 30, 'hinge', 'Tuck chin slightly, keep shins vertical at top, and squeeze glutes.', 'Hyperextending lower back instead of posterior pelvic tilt.'],
    ['Calf Raises', 'Smith Machine / Step', 'smith-machine', ['Calves'], 'Beginner', 3, '15–20', 45, 20, 'squat', 'Pause 1s in the bottom stretch and rise cleanly onto balls of feet.', 'Bouncing rapidly through the ankle joint.'],
    ['Hack Squats', 'Smith Machine / Squat Rack', 'smith-machine', ['Quads', 'Glutes'], 'Intermediate', 3, '10–12', 90, 35, 'squat', 'Place feet slightly forward and control descent to parallel.', 'Letting heels pop up off the platform.'],
    ['Glute Bridges', 'Exercise Mat', 'exercise-mats', ['Glutes', 'Core'], 'Beginner', 3, '15', 45, 0, 'hinge', 'Drive through heels and pause 2 seconds at the top squeeze.', 'Pushing belly upward by arching the lower back.'],
  ]),

  // G. GLUTES (9)
  ...buildCategory('glutes', ['Strength', 'Muscle Building'], [
    ['Hip Thrusts', 'Hip Thrust Bench', 'hip-thrust-bench', ['Gluteus Maximus'], 'Beginner', 4, '10–12', 75, 35, 'hinge', 'Rest lower shoulder blades on bench and lock out hips cleanly.', 'Looking straight up at ceiling so lower back arches.'],
    ['Cable Kickbacks', 'Cable Crossover Machine', 'cable-crossover', ['Glutes'], 'Beginner', 3, '12–15 / leg', 45, 10, 'hinge', 'Keep hips square and extend leg smoothly back at slight angle.', 'Swinging torso or arching lower back on each kick.'],
    ['Glute Bridges', 'Exercise Mat', 'exercise-mats', ['Glutes', 'Hamstrings'], 'Beginner', 3, '15–20', 45, 0, 'hinge', 'Keep ribs tucked down and squeeze glutes evenly at top.', 'Rushing reps without pausing at full extension.'],
    ['Sumo Squats', 'Kettlebell / Dumbbell', 'kettlebells', ['Glutes', 'Inner Thighs'], 'Beginner', 3, '12–15', 60, 12, 'squat', 'Take wide stance with toes angled 35° and drive knees outward.', 'Letting knees collapse inward on the ascent.'],
    ['Bulgarian Split Squats', 'Workout Bench & Dumbbells', 'workout-bench', ['Glutes', 'Quads'], 'Intermediate', 3, '10 / leg', 75, 8, 'squat', 'Use a slightly longer stance and slight torso hinge for glute focus.', 'Pushing mostly off the back foot instead of front leg.'],
    ['Step-Ups', 'Plyometric Box', 'plyo-boxes', ['Glutes', 'Quads'], 'Beginner', 3, '10–12 / leg', 60, 6, 'squat', 'Drive straight through the elevated heel without bouncing off floor.', 'Pushing off the bottom toe to cheat the climb.'],
    ['Romanian Deadlifts', 'Barbell / Dumbbells', 'barbells-plates', ['Glutes', 'Hamstrings'], 'Intermediate', 3, '10–12', 75, 25, 'hinge', 'Keep weight gliding along thighs and drive hips forward smoothly.', 'Letting bar drift far away from shins.'],
    ['Hip Abduction Machine', 'Resistance Bands / Station', 'resistance-bands', ['Glute Medius', 'Outer Hips'], 'Beginner', 3, '15–20', 45, 15, 'squat', 'Press knees outward smoothly and hold 1s at peak contraction.', 'Slamming thighs back inward with momentum.'],
    ['Donkey Kicks', 'Exercise Mat', 'exercise-mats', ['Glutes', 'Core'], 'Beginner', 3, '15 / leg', 45, 0, 'hinge', 'Keep knee bent 90° and press heel toward ceiling without twisting.', 'Arching lower back as leg rises.'],
  ]),

  // H. ABS & CORE (11)
  ...buildCategory('abs', ['Strength', 'Fat Loss'], [
    ['Crunches', 'Exercise Mat', 'exercise-mats', ['Upper Abs'], 'Beginner', 3, '15–20', 45, 0, 'core', 'Curl shoulder blades gently off mat while exhaling.', 'Pulling forward on your neck with your hands.'],
    ['Bicycle Crunches', 'Exercise Mat', 'exercise-mats', ['Obliques', 'Rectus Abdominis'], 'Beginner', 3, '20 total', 45, 0, 'core', 'Rotate ribcage smoothly toward opposite knee at steady tempo.', 'Flailing elbows quickly without rotating the torso.'],
    ['Reverse Crunches', 'Exercise Mat', 'exercise-mats', ['Lower Abs'], 'Beginner', 3, '12–15', 45, 0, 'core', 'Curl pelvis slightly off floor with controlled exhale.', 'Swinging legs for momentum instead of using abs.'],
    ['Leg Raises', 'Exercise Mat', 'exercise-mats', ['Lower Abs', 'Hip Flexors'], 'Intermediate', 3, '10–15', 60, 0, 'core', 'Press lower back flat into mat as you lower legs slowly.', 'Letting lower back arch off the mat as feet drop.'],
    ['Hanging Knee Raises', 'Pull-Up Bars', 'pullup-bars', ['Lower Abs', 'Core'], 'Intermediate', 3, '10–12', 60, 0, 'core', 'Tuck knees smoothly toward chest while avoiding body swing.', 'Swinging wildly forward and back on the bar.'],
    ['Planks', 'Exercise Mat', 'exercise-mats', ['Deep Core', 'Shoulders'], 'Beginner', 3, '30–60s', 45, 0, 'core', 'Stack elbows under shoulders, squeeze glutes, breathe steadily.', 'Letting hips sag down or pike way up in the air.'],
    ['Side Planks', 'Exercise Mat', 'exercise-mats', ['Obliques', 'Core Stability'], 'Beginner', 3, '25–45s / side', 45, 0, 'core', 'Lift bottom hip cleanly so body forms a straight diagonal.', 'Letting top shoulder roll forward.'],
    ['Russian Twists', 'Medicine Ball & Mat', 'medicine-balls', ['Obliques', 'Core'], 'Beginner', 3, '20 total', 45, 4, 'core', 'Keep chest lifted and rotate shoulders smoothly side to side.', 'Rounding back heavily and only moving the hands.'],
    ['Mountain Climbers', 'Exercise Mat', 'exercise-mats', ['Core', 'Cardio'], 'Beginner', 3, '30s', 45, 0, 'cardio-run', 'Hold strong plank hands while driving knees briskly under chest.', 'Bouncing hips high into the air.'],
    ['Cable Crunches', 'Cable Crossover Machine', 'cable-crossover', ['Upper & Lower Abs'], 'Intermediate', 3, '12–15', 60, 18, 'core', 'Kneel tall and flex spine smoothly down toward thighs.', 'Sitting hips back on heels without actually crunching abs.'],
    ['Dead Bugs', 'Exercise Mat', 'exercise-mats', ['Deep Core', 'Spine Stability'], 'Beginner', 3, '12 / side', 45, 0, 'core', 'Extend opposite arm and leg slowly while keeping low back pressed flat.', 'Moving too fast and letting ribs flare upward.'],
  ]),

  // I. CARDIO (12)
  ...buildCategory('cardio', ['Fat Loss', 'Cardio & Endurance'], [
    ['Treadmill Walking', 'Motorized Treadmill', 'treadmill', ['Heart', 'Legs', 'Endurance'], 'Beginner', 1, '15–20 min', 30, 0, 'cardio-run', 'Walk tall at 4.5–5.5 km/h with natural relaxed arm swing.', 'Gripping handrails tightly and hunching forward.'],
    ['Incline Walking', 'Motorized Treadmill', 'treadmill', ['Glutes', 'Calves', 'Cardio'], 'Beginner', 1, '15 min', 30, 0, 'cardio-run', 'Set incline 6–10% at steady 4.5–5.2 km/h without holding rails.', 'Leaning all body weight backward onto the console.'],
    ['Running', 'Motorized Treadmill', 'treadmill', ['Cardio', 'Legs', 'Stamina'], 'Intermediate', 1, '15–25 min', 60, 0, 'cardio-run', 'Land softly under mid-foot at 8–10 km/h with rhythmic breathing.', 'Over-striding heavily onto locked heels.'],
    ['Stationary Cycling', 'Stationary Bike', 'stationary-bike', ['Quads', 'Cardio'], 'Beginner', 1, '20 min', 45, 0, 'cardio-cycle', 'Set saddle to hip height for slight knee bend at bottom pedal.', 'Setting seat too low so knees feel cramped.'],
    ['Spin Bike', 'Studio Spin Bike', 'spin-bike', ['Legs', 'HIIT Cardio'], 'Intermediate', 4, '3 min intervals', 60, 0, 'cardio-cycle', 'Alternate steady seated climbs with high-cadence sprints.', 'Bouncing in the saddle with zero flywheel resistance.'],
    ['Elliptical', 'Elliptical Trainer', 'elliptical', ['Full Body Cardio', 'Low Impact'], 'Beginner', 1, '15–20 min', 45, 0, 'cardio-run', 'Push and pull moving handles evenly with upright posture.', 'Leaning heavily on stationary bars.'],
    ['Rowing Machine', 'Rowing Machine', 'rowing-machine', ['Back', 'Legs', 'Cardio'], 'Intermediate', 3, '5 min', 60, 0, 'pull', 'Drive in sequence: Legs → Hips → Arms, then reverse smoothly.', 'Pulling with arms before legs finish extending.'],
    ['Stair Climber', 'Stair Climber', 'stair-climber', ['Glutes', 'Quads', 'Cardio'], 'Intermediate', 1, '12–15 min', 60, 0, 'cardio-run', 'Place full foot on each step and keep posture tall.', 'Slumping elbows heavily over the side handrails.'],
    ['Jump Rope', 'Skipping Ropes', 'skipping-ropes', ['Calves', 'Agility', 'Cardio'], 'Beginner', 4, '60s', 45, 0, 'cardio-jump', 'Stay light on balls of feet and turn rope from wrists.', 'Jumping far too high or swinging entire arms wide.'],
    ['High Knees', 'Open Functional Floor', 'exercise-mats', ['Core', 'Hip Flexors', 'Cardio'], 'Beginner', 3, '40s', 30, 0, 'cardio-run', 'Drive knees swiftly to hip height while pumping arms.', 'Leaning torso backward while lifting knees.'],
    ['Jumping Jacks', 'Open Functional Floor', 'exercise-mats', ['Full Body Warm-Up', 'Cardio'], 'Beginner', 3, '45s', 30, 0, 'cardio-jump', 'Land softly with knees unlocked and overhead arm sweep.', 'Stomping flat-footed with rigid legs.'],
    ['Burpees', 'Exercise Mat', 'exercise-mats', ['Full Body Conditioning'], 'Advanced', 3, '10–12', 60, 0, 'cardio-jump', 'Step or hop cleanly to strong plank, then jump with soft knees.', 'Letting lower back sag hard in the plank drop.'],
  ]),

  // J. FUNCTIONAL TRAINING (9)
  ...buildCategory('functional', ['Strength', 'Fat Loss', 'Cardio & Endurance'], [
    ['Kettlebell Swings', 'Kettlebells', 'kettlebells', ['Glutes', 'Hamstrings', 'Core'], 'Intermediate', 4, '15', 60, 10, 'functional', 'Hinge at hips and snap glutes forward so bell floats to chest height.', 'Squatting up and down or lifting with shoulders instead of hips.'],
    ['Battle Ropes', 'Battle Ropes', 'battle-ropes', ['Shoulders', 'Core', 'Conditioning'], 'Intermediate', 4, '30s', 45, 0, 'functional', 'Sink into athletic quarter-squat and send smooth waves to anchor.', 'Standing tall with locked knees and shrugged shoulders.'],
    ['Medicine Ball Slams', 'Medicine Balls', 'medicine-balls', ['Core', 'Lats', 'Power'], 'Beginner', 3, '12–15', 60, 6, 'functional', 'Reach tall overhead and slam ball down using core and hips.', 'Rounding back heavily while picking the ball up.'],
    ['Box Jumps', 'Plyometric Boxes', 'plyo-boxes', ['Explosive Legs', 'Glutes'], 'Intermediate', 3, '8–10', 75, 0, 'cardio-jump', 'Swing arms, jump smoothly onto box, and step down carefully.', 'Landing stiff-legged or jumping backward off tall box.'],
    ["Farmer's Walk", 'Heavy Dumbbells / Kettlebells', 'kettlebells', ['Grip', 'Core', 'Traps'], 'Beginner', 3, '40s walk', 60, 12, 'functional', 'Stand proud with shoulders down and take crisp steady steps.', 'Leaning side to side or letting shoulders round forward.'],
    ['Sled Push', 'Functional Turf Lane', 'plyo-boxes', ['Legs', 'Glutes', 'Power'], 'Intermediate', 4, '20m push', 75, 30, 'functional', 'Lean forward at 45° with braced core and drive powerful strides.', 'Looking straight down or letting arms collapse.'],
    ['Resistance Band Exercises', 'Resistance Bands', 'resistance-bands', ['Glutes', 'Shoulders', 'Stability'], 'Beginner', 3, '15', 45, 0, 'functional', 'Maintain steady band tension without letting it snap back.', 'Allowing the band to go completely slack between reps.'],
    ['TRX Training', 'TRX Suspension Trainer', 'trx-trainer', ['Core', 'Back', 'Balance'], 'Intermediate', 3, '12', 60, 0, 'pull', 'Keep straps taut and body in a clean plank alignment.', 'Letting straps go loose or shrugging at top of rows.'],
    ['Agility Ladder', 'Functional Floor Lane', 'skipping-ropes', ['Footwork', 'Agility', 'Cardio'], 'Beginner', 4, '30s drills', 30, 0, 'cardio-run', 'Stay light on balls of feet with quick rhythmic steps.', 'Looking straight down at feet with hunched back.'],
  ]),

  // K. STRETCHING & MOBILITY (11)
  ...buildCategory('stretching', ['Mobility & Flexibility', 'Active Recovery'], [
    ['Dynamic Warm-Up', 'Stretching Mats', 'stretching-mats', ['Full Body Joints'], 'Beginner', 1, '5 min', 15, 0, 'stretch', 'Flow through arm circles, leg swings, hip openers & torso twists.', 'Skipping warm-up and jumping straight into heavy lifts.'],
    ['Hamstring Stretch', 'Stretching Mats', 'stretching-mats', ['Hamstrings', 'Lower Back'], 'Beginner', 2, '30s / leg', 15, 0, 'stretch', 'Hinge forward with long spine until gentle stretch along back thigh.', 'Bouncing forcefully or rounding upper spine hard.'],
    ['Quad Stretch', 'Stretching Mats', 'stretching-mats', ['Quadriceps', 'Hip Flexors'], 'Beginner', 2, '30s / leg', 15, 0, 'stretch', 'Keep knees close together and gently tuck pelvis forward.', 'Flaring knee out to the side or arching lower back.'],
    ['Hip Flexor Stretch', 'Stretching Mats', 'stretching-mats', ['Hip Flexors', 'Psoas'], 'Beginner', 2, '30s / side', 15, 0, 'stretch', 'Kneel tall in half-kneeling lunge and gently squeeze back glute.', 'Leaning far forward with an over-arched low back.'],
    ['Shoulder Mobility', 'Resistance Band / Mat', 'resistance-bands', ['Shoulders', 'Thoracic Spine'], 'Beginner', 2, '12 slow reps', 15, 0, 'stretch', 'Perform slow band pass-throughs and wall slides with ease.', 'Forcing through sharp shoulder pinching.'],
    ['Cat-Cow Stretch', 'Yoga Mats', 'yoga-mats', ['Spine', 'Core', 'Back'], 'Beginner', 2, '10 breaths', 15, 0, 'yoga', 'Inhale to lift chest gently, exhale to round spine smoothly.', 'Rushing movements without syncing breath.'],
    ["Child's Pose", 'Yoga Mats', 'yoga-mats', ['Lower Back', 'Hips', 'Shoulders'], 'Beginner', 2, '45s', 15, 0, 'yoga', 'Sink hips toward heels and reach fingertips softly forward.', 'Tensing shoulders instead of relaxing into the floor.'],
    ['Downward Dog', 'Yoga Mats', 'yoga-mats', ['Hamstrings', 'Calves', 'Shoulders'], 'Beginner', 2, '40s', 15, 0, 'yoga', 'Press palms gently, lengthen spine, and pedal heels comfortably.', 'Forcing heels flat at the expense of rounding back.'],
    ['Cobra Stretch', 'Yoga Mats', 'yoga-mats', ['Abs', 'Chest', 'Spine'], 'Beginner', 2, '30s', 15, 0, 'yoga', 'Keep elbows softly bent and shoulders drawn away from ears.', 'Pushing aggressively into painful low-back compression.'],
    ['Foam Rolling', 'Foam Rollers', 'foam-rollers', ['Quads', 'Calves', 'Upper Back'], 'Beginner', 1, '5 min', 15, 0, 'stretch', 'Roll slowly over tight muscle bellies for 30–45s per area.', 'Rolling directly over joints or lower spine vertebrae.'],
    ['Full Body Cooldown', 'Stretching Mats', 'stretching-mats', ['Full Body Recovery'], 'Beginner', 1, '6 min', 15, 0, 'stretch', 'Combine slow walking, chest opener, hip stretch & deep breathing.', 'Stopping abruptly after intense cardio without cooling down.'],
  ]),

  // L. YOGA & RECOVERY (8)
  ...buildCategory('yoga', ['Mobility & Flexibility', 'Active Recovery'], [
    ['Beginner Yoga', 'Yoga Mats & Blocks', 'yoga-mats', ['Flexibility', 'Balance', 'Calm'], 'Beginner', 1, '15 min', 15, 0, 'yoga', 'Flow gently through Mountain, Cat-Cow, Warrior I & Child’s Pose.', 'Holding breath during balance poses.'],
    ['Power Yoga', 'Yoga Mats', 'yoga-mats', ['Core', 'Legs', 'Strength'], 'Intermediate', 1, '20 min', 30, 0, 'yoga', 'Link strong Chair, Warrior II & Chaturanga transitions with breath.', 'Collapsing shoulders during plank transitions.'],
    ['Vinyasa Flow', 'Yoga Mats', 'yoga-mats', ['Mobility', 'Endurance', 'Mindfulness'], 'Intermediate', 1, '20 min', 20, 0, 'yoga', 'Match every inhale and exhale smoothly with each sun salutation.', 'Rushing transitions ahead of your natural breath.'],
    ['Restorative Yoga', 'Yoga Mats & Cushions', 'meditation-cushions', ['Nervous System', 'Hips', 'Back'], 'Beginner', 1, '15 min', 15, 0, 'yoga', 'Hold supported poses comfortably for 2–3 minutes with soft breathing.', 'Straining to stretch deeply instead of fully releasing.'],
    ['Breathing Exercises', 'Meditation Cushions', 'meditation-cushions', ['Lungs', 'Focus', 'Stress Relief'], 'Beginner', 3, '4-4-6 box cycles', 15, 0, 'yoga', 'Inhale 4s, hold softly 4s, exhale slowly 6s to lower heart rate.', 'Taking shallow chest breaths with raised shoulders.'],
    ['Meditation', 'Meditation Cushions', 'meditation-cushions', ['Mental Clarity', 'Recovery'], 'Beginner', 1, '10 min', 15, 0, 'yoga', 'Sit tall, relax jaw and eyelids, and gently anchor focus to breath.', 'Judging wandering thoughts instead of returning calmly.'],
    ['Full Body Recovery', 'Recovery Lounge & Roller', 'recovery-lounge', ['Full Body Mobility'], 'Beginner', 1, '12 min', 15, 0, 'stretch', 'Pair light foam rolling, hip openers, and mindful breathing.', 'Skipping hydration after recovery work.'],
    ['Post-Workout Stretching', 'Stretching Mats', 'stretching-mats', ['Worked Muscles'], 'Beginner', 1, '8 min', 15, 0, 'stretch', 'Hold calm static stretches for every major muscle trained today.', 'Bouncing inside static post-workout stretches.'],
  ]),
];

export function getCamelCrewExercise(id: string): CamelCrewExercise | undefined {
  return CAMEL_CREW_EXERCISES.find((e) => e.id === id);
}

// ==================== ALL 19 PERSONALIZED WORKOUT PROGRAMS BY KHALID ====================
export const KHALID_PROGRAMS: KhalidProgram[] = [
  {
    id: 'prog-full-body',
    name: 'Full Body Workout',
    goal: 'Strength',
    level: 'Beginner',
    durationMin: 35,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-dynamic-warm-up', 'cardio-treadmill-walking'],
    mainIds: ['legs-goblet-squats', 'chest-dumbbell-bench-press', 'back-lat-pulldown', 'shoulders-dumbbell-shoulder-press', 'abs-planks'],
    cooldownIds: ['stretching-full-body-cooldown'],
    khalidNote: "My go-to balanced full-body session! Hit every major muscle cleanly with 60–75s rest.",
  },
  {
    id: 'prog-upper-body',
    name: 'Upper Body Workout',
    goal: 'Muscle Building',
    level: 'Intermediate',
    durationMin: 40,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-shoulder-mobility'],
    mainIds: ['chest-incline-bench-press', 'back-seated-cable-row', 'shoulders-lateral-raises', 'biceps-dumbbell-curls', 'triceps-rope-pushdowns'],
    cooldownIds: ['stretching-full-body-cooldown'],
    khalidNote: 'Balanced push-pull upper training to build sculpted posture and strong arms.',
  },
  {
    id: 'prog-lower-body',
    name: 'Lower Body Workout',
    goal: 'Strength',
    level: 'Intermediate',
    durationMin: 40,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-dynamic-warm-up', 'stretching-hip-flexor-stretch'],
    mainIds: ['legs-barbell-squats', 'legs-romanian-deadlifts', 'legs-leg-press', 'legs-leg-curls', 'legs-calf-raises'],
    cooldownIds: ['stretching-hamstring-stretch', 'stretching-quad-stretch'],
    khalidNote: 'Drive through your heels and take full 75–90s rest between heavy lower-body sets.',
  },
  {
    id: 'prog-push-day',
    name: 'Push Day',
    goal: 'Muscle Building',
    level: 'Intermediate',
    durationMin: 45,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-shoulder-mobility'],
    mainIds: ['chest-barbell-bench-press', 'chest-incline-dumbbell-fly', 'shoulders-shoulder-press', 'shoulders-lateral-raises', 'triceps-tricep-pushdowns', 'triceps-overhead-tricep-extensions'],
    cooldownIds: ['yoga-post-workout-stretching'],
    khalidNote: 'Classic Push Day targeting Chest, Front/Side Shoulders, and Triceps smoothly.',
  },
  {
    id: 'prog-pull-day',
    name: 'Pull Day',
    goal: 'Muscle Building',
    level: 'Intermediate',
    durationMin: 45,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-shoulder-mobility', 'stretching-cat-cow-stretch'],
    mainIds: ['back-wide-grip-lat-pulldown', 'back-bent-over-barbell-row', 'back-seated-cable-row', 'shoulders-face-pulls', 'biceps-barbell-bicep-curls', 'biceps-hammer-curls'],
    cooldownIds: ['yoga-post-workout-stretching'],
    khalidNote: 'Pull with your elbows and squeeze shoulder blades together on every back movement.',
  },
  {
    id: 'prog-legs-day',
    name: 'Legs Day',
    goal: 'Strength',
    level: 'Advanced',
    durationMin: 50,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-dynamic-warm-up'],
    mainIds: ['legs-barbell-squats', 'legs-hack-squats', 'legs-bulgarian-split-squats', 'legs-leg-extensions', 'legs-leg-curls', 'legs-calf-raises'],
    cooldownIds: ['stretching-foam-rolling', 'stretching-hamstring-stretch'],
    khalidNote: 'Strong legs build athletic power — hydrate well between every set!',
  },
  {
    id: 'prog-chest-triceps',
    name: 'Chest & Triceps',
    goal: 'Muscle Building',
    level: 'Intermediate',
    durationMin: 40,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-shoulder-mobility'],
    mainIds: ['chest-dumbbell-bench-press', 'chest-cable-chest-fly', 'chest-pec-deck-fly', 'triceps-close-grip-bench-press', 'triceps-rope-pushdowns', 'triceps-bench-dips'],
    cooldownIds: ['yoga-post-workout-stretching'],
    khalidNote: 'Start with heavy presses, then finish with controlled flyes and tricep isolation.',
  },
  {
    id: 'prog-back-biceps',
    name: 'Back & Biceps',
    goal: 'Muscle Building',
    level: 'Intermediate',
    durationMin: 40,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-cat-cow-stretch'],
    mainIds: ['back-lat-pulldown', 'back-single-arm-dumbbell-row', 'back-straight-arm-pulldown', 'biceps-incline-dumbbell-curls', 'biceps-cable-curls', 'biceps-concentration-curls'],
    cooldownIds: ['stretching-child-s-pose'],
    khalidNote: 'Focus on full lat stretch before squeezing your biceps at the end of the session.',
  },
  {
    id: 'prog-shoulder-day',
    name: 'Shoulder Day',
    goal: 'Muscle Building',
    level: 'Intermediate',
    durationMin: 35,
    equipmentFocus: 'Dumbbells & Bench',
    warmupIds: ['stretching-shoulder-mobility'],
    mainIds: ['shoulders-arnold-press', 'shoulders-lateral-raises', 'shoulders-front-raises', 'shoulders-rear-delt-fly', 'shoulders-reverse-pec-deck'],
    cooldownIds: ['stretching-full-body-cooldown'],
    khalidNote: 'All three deltoid heads trained cleanly with light-to-moderate precision weights.',
  },
  {
    id: 'prog-glutes-legs',
    name: 'Glutes & Legs',
    goal: 'Muscle Building',
    level: 'Intermediate',
    durationMin: 45,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-hip-flexor-stretch', 'glutes-glute-bridges'],
    mainIds: ['glutes-hip-thrusts', 'glutes-sumo-squats', 'glutes-bulgarian-split-squats', 'glutes-romanian-deadlifts', 'glutes-cable-kickbacks', 'glutes-hip-abduction-machine'],
    cooldownIds: ['stretching-quad-stretch', 'stretching-hamstring-stretch'],
    khalidNote: 'Pause 1–2 full seconds at the top of every hip thrust and kickback!',
  },
  {
    id: 'prog-abs-core',
    name: 'Abs & Core',
    goal: 'Strength',
    level: 'Beginner',
    durationMin: 20,
    equipmentFocus: 'Bodyweight & Mat',
    warmupIds: ['stretching-cat-cow-stretch'],
    mainIds: ['abs-dead-bugs', 'abs-planks', 'abs-side-planks', 'abs-bicycle-crunches', 'abs-reverse-crunches', 'abs-russian-twists'],
    cooldownIds: ['stretching-cobra-stretch'],
    khalidNote: 'Slow, controlled breathing turns every core rep into deep stability strength.',
  },
  {
    id: 'prog-cardio-fat-loss',
    name: 'Cardio & Fat Loss',
    goal: 'Fat Loss',
    level: 'Intermediate',
    durationMin: 30,
    equipmentFocus: 'Cardio & Functional',
    warmupIds: ['stretching-dynamic-warm-up', 'cardio-jumping-jacks'],
    mainIds: ['cardio-incline-walking', 'cardio-spin-bike', 'cardio-rowing-machine', 'cardio-jump-rope', 'abs-mountain-climbers'],
    cooldownIds: ['stretching-full-body-cooldown'],
    khalidNote: 'Keep steady heart-rate rhythm and sip water every 5–10 minutes!',
  },
  {
    id: 'prog-strength-training',
    name: 'Strength Training',
    goal: 'Strength',
    level: 'Advanced',
    durationMin: 50,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-dynamic-warm-up'],
    mainIds: ['legs-barbell-squats', 'chest-barbell-bench-press', 'back-bent-over-barbell-row', 'shoulders-shoulder-press', 'legs-romanian-deadlifts'],
    cooldownIds: ['stretching-foam-rolling'],
    khalidNote: 'Big compound lifts with strict form and 90-second recovery between sets.',
  },
  {
    id: 'prog-muscle-building',
    name: 'Muscle Building',
    goal: 'Muscle Building',
    level: 'Intermediate',
    durationMin: 45,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-dynamic-warm-up'],
    mainIds: ['chest-incline-bench-press', 'back-lat-pulldown', 'legs-leg-press', 'shoulders-lateral-raises', 'biceps-preacher-curls', 'triceps-skull-crushers'],
    cooldownIds: ['yoga-post-workout-stretching'],
    khalidNote: 'Target 8–12 clean hypertrophy reps with a slow 2-second lowering phase.',
  },
  {
    id: 'prog-beginner-fitness',
    name: 'Beginner Fitness',
    goal: 'Strength',
    level: 'Beginner',
    durationMin: 25,
    equipmentFocus: 'Full Gym',
    warmupIds: ['cardio-treadmill-walking'],
    mainIds: ['chest-chest-press-machine', 'back-seated-cable-row', 'legs-goblet-squats', 'glutes-glute-bridges', 'abs-planks'],
    cooldownIds: ['stretching-full-body-cooldown'],
    khalidNote: 'Welcome to Camel Crew Gym! Guided machines make learning great form effortless.',
  },
  {
    id: 'prog-intermediate-fitness',
    name: 'Intermediate Fitness',
    goal: 'Muscle Building',
    level: 'Intermediate',
    durationMin: 40,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-dynamic-warm-up'],
    mainIds: ['chest-dumbbell-bench-press', 'back-t-bar-row', 'legs-walking-lunges', 'shoulders-dumbbell-shoulder-press', 'functional-kettlebell-swings', 'abs-hanging-knee-raises'],
    cooldownIds: ['stretching-foam-rolling'],
    khalidNote: 'Step up your training with free weights, unilateral lunges, and dynamic power.',
  },
  {
    id: 'prog-advanced-fitness',
    name: 'Advanced Fitness',
    goal: 'Strength',
    level: 'Advanced',
    durationMin: 55,
    equipmentFocus: 'Full Gym',
    warmupIds: ['stretching-dynamic-warm-up', 'cardio-jump-rope'],
    mainIds: ['legs-barbell-squats', 'back-pull-ups', 'chest-barbell-bench-press', 'functional-box-jumps', 'functional-battle-ropes', 'cardio-burpees'],
    cooldownIds: ['stretching-foam-rolling', 'yoga-breathing-exercises'],
    khalidNote: 'High-performance hybrid strength and conditioning — stay sharp on every rep!',
  },
  {
    id: 'prog-functional-fitness',
    name: 'Functional Fitness',
    goal: 'Cardio & Endurance',
    level: 'Intermediate',
    durationMin: 35,
    equipmentFocus: 'Cardio & Functional',
    warmupIds: ['stretching-dynamic-warm-up', 'functional-agility-ladder'],
    mainIds: ['functional-kettlebell-swings', 'functional-battle-ropes', 'functional-medicine-ball-slams', 'functional-farmer-s-walk', 'functional-trx-training', 'functional-sled-push'],
    cooldownIds: ['stretching-full-body-cooldown'],
    khalidNote: 'Real-world athletic conditioning for grip, core power, and agility.',
  },
  {
    id: 'prog-active-recovery',
    name: 'Active Recovery',
    goal: 'Active Recovery',
    level: 'Beginner',
    durationMin: 25,
    equipmentFocus: 'Bodyweight & Mat',
    warmupIds: ['stretching-cat-cow-stretch', 'stretching-downward-dog'],
    mainIds: ['yoga-beginner-yoga', 'stretching-foam-rolling', 'yoga-restorative-yoga', 'yoga-breathing-exercises', 'yoga-meditation'],
    cooldownIds: ['yoga-full-body-recovery'],
    khalidNote: 'Recovery is where your muscles grow stronger — breathe deeply and unwind.',
  },
];

export function recommendProgramByKhalid(params: {
  goal: WorkoutGoal;
  level: DifficultyLevel;
  equipment: KhalidProgram['equipmentFocus'] | 'Any';
  maxDurationMin: number;
}): { program: KhalidProgram; reason: string } {
  const scored = KHALID_PROGRAMS.map((p) => {
    let score = 0;
    if (p.goal === params.goal) score += 5;
    if (p.level === params.level) score += 3;
    if (params.equipment === 'Any' || p.equipmentFocus === params.equipment) score += 2;
    if (p.durationMin <= params.maxDurationMin + 5) score += 2;
    return { p, score };
  }).sort((a, b) => b.score - a.score);

  const best = scored[0].p;
  return {
    program: best,
    reason: `Based on your ${params.goal} goal, ${params.level} experience, and ~${params.maxDurationMin} min schedule, I recommend "${best.name}" (${best.durationMin} min). ${best.khalidNote}`,
  };
}

// ==================== PERSISTED FITNESS TRACKER (STARTS 100% EMPTY!) ====================
const TRACKER_KEY = 'camel-crew-gym-tracker-v1';

export const EMPTY_TRACKER_STATE: CamelCrewTrackerState = {
  logs: [],
  favoriteExerciseIds: [],
  customRoutines: [],
  todayPlannedIds: [],
};

export function loadCamelCrewTracker(): CamelCrewTrackerState {
  try {
    const raw = window.localStorage.getItem(TRACKER_KEY);
    if (!raw) return EMPTY_TRACKER_STATE;
    const parsed = JSON.parse(raw) as Partial<CamelCrewTrackerState>;
    return {
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
      favoriteExerciseIds: Array.isArray(parsed.favoriteExerciseIds) ? parsed.favoriteExerciseIds : [],
      customRoutines: Array.isArray(parsed.customRoutines) ? parsed.customRoutines : [],
      todayPlannedIds: Array.isArray(parsed.todayPlannedIds) ? parsed.todayPlannedIds : [],
    };
  } catch {
    return EMPTY_TRACKER_STATE;
  }
}

export function saveCamelCrewTracker(state: CamelCrewTrackerState): void {
  try {
    window.localStorage.setItem(TRACKER_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function getLocalDayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
