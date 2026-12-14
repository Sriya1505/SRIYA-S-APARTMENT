import { KitchenRecipe } from './kitchenData';

export type WorkflowActionKey =
  | 'collect'
  | 'counter'
  | 'wash'
  | 'chop'
  | 'crack-eggs'
  | 'whisk-eggs'
  | 'mix'
  | 'prepare-cookware'
  | 'power-heat'
  | 'add-butter'
  | 'pour-mixture'
  | 'cook-timer'
  | 'add-cheese'
  | 'fold-omelette'
  | 'turn-off'
  | 'plate';

export interface WorkflowStepDef {
  key: WorkflowActionKey;
  phase: 'prep' | 'cook';
  title: string;
  buttonLabel: string;
  emoji: string;
  requiredActionHint: string;
  cookwareLabel?: string;
}

export interface SessionStepFlags {
  placedOnCounter: boolean;
  washed: boolean;
  chopped: boolean;
  crackedEggs: boolean;
  whiskedEggs: boolean;
  mixed: boolean;
  cookwarePrepared: boolean;
  butterAdded: boolean;
  mixturePoured: boolean;
  cheeseAdded: boolean;
  omeletteFolded: boolean;
  applianceTurnedOff: boolean;
}

/**
 * Generates tailored, non-generic preparation & cooking sub-steps per recipe!
 * Gives Veggie Cheese Omelette its full 18-step realistic sequence and gives
 * Oven, Rice Cooker, Blender, Microwave, Toaster, Stove & Counter recipes
 * distinct authentic workflows.
 */
export function buildRecipeWorkflow(
  recipe: KitchenRecipe,
  needsWashing: boolean,
  needsChopping: boolean
): WorkflowStepDef[] {
  if (recipe.id === 'omelette') {
    return [
      {
        key: 'collect',
        phase: 'prep',
        title: '1. Collect 2 Eggs, 1 Tomato, 1 Onion, 1 Cheese & 1 Butter',
        buttonLabel: 'Collect Ingredients',
        emoji: '🧺',
        requiredActionHint: 'Gather all 5 ingredients from the Fridge into your basket.',
      },
      {
        key: 'counter',
        phase: 'prep',
        title: '2. Place Ingredients on Kitchen Counter',
        buttonLabel: 'Place on Counter',
        emoji: '🪵',
        requiredActionHint: 'Collect all required ingredients into your basket first.',
      },
      {
        key: 'wash',
        phase: 'prep',
        title: '3. Wash Tomato & Onion at Sink',
        buttonLabel: 'Wash Veggies',
        emoji: '💧',
        requiredActionHint: 'Place ingredients on the counter before washing.',
      },
      {
        key: 'chop',
        phase: 'prep',
        title: '4. Chop Tomato & Onion on Cutting Board',
        buttonLabel: 'Chop Vegetables',
        emoji: '🔪',
        requiredActionHint: 'Wash the tomato and onion before chopping.',
      },
      {
        key: 'crack-eggs',
        phase: 'prep',
        title: '5. Crack 2 Eggs into Mixing Bowl',
        buttonLabel: 'Crack Eggs',
        emoji: '🥚',
        requiredActionHint: 'Chop the vegetables first.',
      },
      {
        key: 'whisk-eggs',
        phase: 'prep',
        title: '6. Whisk Eggs Until Fluffy',
        buttonLabel: 'Whisk Eggs',
        emoji: '🥄',
        requiredActionHint: 'Crack the eggs into the bowl before whisking.',
      },
      {
        key: 'mix',
        phase: 'prep',
        title: '7. Mix Chopped Veggies into Eggs',
        buttonLabel: 'Mix Veggies',
        emoji: '🥣',
        requiredActionHint: 'Whisk the eggs before mixing in the veggies.',
      },
      {
        key: 'prepare-cookware',
        phase: 'cook',
        title: '8. Prepare Non-Stick Frying Pan on Stove',
        buttonLabel: 'Place Frying Pan',
        emoji: '🍳',
        requiredActionHint: 'Finish mixing the omelette batter first.',
        cookwareLabel: 'Frying Pan',
      },
      {
        key: 'power-heat',
        phase: 'cook',
        title: '9. Turn ON Stove & Set MEDIUM Heat',
        buttonLabel: 'Set Stove ON · MEDIUM',
        emoji: '🔥',
        requiredActionHint: 'Place the frying pan on the stove first.',
      },
      {
        key: 'add-butter',
        phase: 'cook',
        title: '10. Melt Butter in Warm Frying Pan',
        buttonLabel: 'Add Butter to Pan',
        emoji: '🧈',
        requiredActionHint: 'Turn ON the stove burner on MEDIUM heat first.',
      },
      {
        key: 'pour-mixture',
        phase: 'cook',
        title: '11. Pour Egg & Veggie Mixture into Pan',
        buttonLabel: 'Pour Egg Mixture',
        emoji: '🥣',
        requiredActionHint: 'Melt butter in the pan before pouring the eggs.',
      },
      {
        key: 'cook-timer',
        phase: 'cook',
        title: '12. Cook Omelette Until Golden & Set',
        buttonLabel: 'Cook Omelette',
        emoji: '⏱️',
        requiredActionHint: 'Pour the egg mixture into the pan to start the timer.',
      },
      {
        key: 'add-cheese',
        phase: 'cook',
        title: '13. Sprinkle Melted Cheese on Omelette',
        buttonLabel: 'Add Cheese',
        emoji: '🧀',
        requiredActionHint: 'Cook the omelette until 100% set first.',
      },
      {
        key: 'fold-omelette',
        phase: 'cook',
        title: '14. Gently Fold the Cheese Omelette',
        buttonLabel: 'Fold Omelette',
        emoji: '🌮',
        requiredActionHint: 'Add cheese before folding the omelette.',
      },
      {
        key: 'turn-off',
        phase: 'cook',
        title: '15. Turn OFF the Stove Burner',
        buttonLabel: 'Turn OFF Stove',
        emoji: '⏻',
        requiredActionHint: 'Fold the omelette before turning off the heat.',
      },
      {
        key: 'plate',
        phase: 'cook',
        title: '16. Transfer Omelette to Plate & Serve',
        buttonLabel: 'Plate & Serve!',
        emoji: '🍽️',
        requiredActionHint: 'Turn off the stove before plating your omelette.',
      },
    ];
  }

  const steps: WorkflowStepDef[] = [
    {
      key: 'collect',
      phase: 'prep',
      title: '1. Collect Required Ingredients',
      buttonLabel: 'Collect Ingredients',
      emoji: '🧺',
      requiredActionHint: 'Collect all recipe ingredients from Fridge & Pantry.',
    },
    {
      key: 'counter',
      phase: 'prep',
      title: '2. Carry & Place on Kitchen Counter',
      buttonLabel: 'Place on Counter',
      emoji: '🪵',
      requiredActionHint: 'Collect ingredients into your basket first.',
    },
  ];

  let idx = 3;
  if (needsWashing) {
    steps.push({
      key: 'wash',
      phase: 'prep',
      title: `${idx++}. Wash Fresh Produce / Grains at Sink`,
      buttonLabel: 'Wash at Sink',
      emoji: '💧',
      requiredActionHint: 'Place ingredients on counter before washing.',
    });
  }
  if (needsChopping) {
    steps.push({
      key: 'chop',
      phase: 'prep',
      title: `${idx++}. Chop & Peel Ingredients`,
      buttonLabel: 'Chop / Peel',
      emoji: '🔪',
      requiredActionHint: needsWashing
        ? 'Wash ingredients before chopping.'
        : 'Place ingredients on counter first.',
    });
  }
  steps.push({
    key: 'mix',
    phase: 'prep',
    title: `${idx++}. Mix & Season in Bowl`,
    buttonLabel: 'Mix Ingredients',
    emoji: '🥣',
    requiredActionHint: 'Finish washing & chopping before mixing.',
  });

  const cookwareByAppliance: Record<KitchenRecipe['appliance'], { label: string; emoji: string }> = {
    stove: { label: 'Pan / Pot on Stove', emoji: '🍳' },
    oven: { label: 'Lined Baking Tray', emoji: '🧁' },
    microwave: { label: 'Microwave-Safe Bowl', emoji: '🍲' },
    blender: { label: 'Blender Jar & Lid', emoji: '🍓' },
    'rice-cooker': { label: 'Inner Rice Pot + Water', emoji: '🍚' },
    toaster: { label: 'Toaster Slots', emoji: '🍞' },
    counter: { label: 'Chilled Serving Bowl', emoji: '🥗' },
  };
  const cw = cookwareByAppliance[recipe.appliance];

  steps.push({
    key: 'prepare-cookware',
    phase: 'cook',
    title: `${idx++}. Prepare ${cw.label}`,
    buttonLabel: `Prep ${cw.label}`,
    emoji: cw.emoji,
    requiredActionHint: 'Mix ingredients before preparing cookware.',
    cookwareLabel: cw.label,
  });

  if (recipe.appliance === 'stove') {
    steps.push({
      key: 'power-heat',
      phase: 'cook',
      title: `${idx++}. Turn ON Stove (${recipe.idealHeat.toUpperCase()} Heat)`,
      buttonLabel: `Stove ON · ${recipe.idealHeat.toUpperCase()}`,
      emoji: '🔥',
      requiredActionHint: 'Prepare pan/pot first.',
    });
  } else if (recipe.appliance === 'oven') {
    steps.push({
      key: 'power-heat',
      phase: 'cook',
      title: `${idx++}. Preheat Oven to ${recipe.idealOvenTemp ?? 180}°C & Close Door`,
      buttonLabel: `Set ${recipe.idealOvenTemp ?? 180}°C`,
      emoji: '🌡️',
      requiredActionHint: 'Prepare the baking tray first.',
    });
  } else if (recipe.appliance === 'blender') {
    steps.push({
      key: 'power-heat',
      phase: 'cook',
      title: `${idx++}. Latch Blender Lid Securely`,
      buttonLabel: 'Latch Blender Lid',
      emoji: '🔒',
      requiredActionHint: 'Load ingredients into blender jar first.',
    });
  } else if (recipe.appliance === 'rice-cooker') {
    steps.push({
      key: 'power-heat',
      phase: 'cook',
      title: `${idx++}. Add Water & Close Rice Cooker Lid`,
      buttonLabel: 'Add Water & Ready',
      emoji: '💧',
      requiredActionHint: 'Place ingredients in inner rice pot first.',
    });
  } else if (recipe.appliance === 'microwave') {
    steps.push({
      key: 'power-heat',
      phase: 'cook',
      title: `${idx++}. Set Microwave Timer (${recipe.cookTimeSec}s)`,
      buttonLabel: `Set ${recipe.cookTimeSec}s Timer`,
      emoji: '⏲️',
      requiredActionHint: 'Place microwave bowl inside first.',
    });
  }

  steps.push({
    key: 'cook-timer',
    phase: 'cook',
    title:
      recipe.appliance === 'counter'
        ? `${idx++}. Toss & Chill Fresh Dish`
        : recipe.appliance === 'blender'
        ? `${idx++}. Blend Until Silky Smooth`
        : recipe.appliance === 'oven'
        ? `${idx++}. Bake Until Golden`
        : recipe.appliance === 'rice-cooker'
        ? `${idx++}. Steam in Rice Cooker`
        : `${idx++}. Cook & Monitor Timer`,
    buttonLabel:
      recipe.appliance === 'blender'
        ? 'Start Blending'
        : recipe.appliance === 'oven'
        ? 'Start Baking'
        : recipe.appliance === 'rice-cooker'
        ? 'Start Rice Cooker'
        : recipe.appliance === 'counter'
        ? 'Toss & Finish'
        : 'Start Cooking',
    emoji: '⏱️',
    requiredActionHint: 'Set up the appliance before starting the timer.',
  });

  steps.push({
    key: 'plate',
    phase: 'cook',
    title: `${idx++}. Plate Dish & Serve to Table`,
    buttonLabel: 'Plate & Serve!',
    emoji: '🍽️',
    requiredActionHint: 'Wait for cooking progress to reach 100% first.',
  });

  return steps;
}
