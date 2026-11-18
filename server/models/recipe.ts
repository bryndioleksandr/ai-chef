import {Schema, model, InferSchemaType} from 'mongoose'
import {
    INGREDIENT_UNITS,
    CUISINES,
    DIETS,
    MEAL_TYPES,
    EXTRA_INGREDIENTS,
    AMBITIONS,
    MAX_SPICES,
    MAX_EXCLUDED, COOKING_DIFFICULTIES
} from "@ai-chef/shared";

const exactQuantitySchema = new Schema({
    amount: {
        type: Number,
        required: true,
        min: 0,
        max: 100_000
    },
    unit: {
        type: String,
        enum: INGREDIENT_UNITS,
        required: true
    }
}, {_id: false});

const plentyQuantitySchema = new Schema({}, {_id: false});

const toTasteQuantitySchema = new Schema({}, {_id: false});

const quantitySchema = new Schema({
    type: {
        type: String,
        required: true,
        enum: ['exact', 'plenty', 'to_taste']
    }
}, {_id: false, discriminatorKey: 'type'});

quantitySchema.discriminator('exact', exactQuantitySchema);
quantitySchema.discriminator('plenty', plentyQuantitySchema);
quantitySchema.discriminator('to_taste', toTasteQuantitySchema);


const ingredientSchema = new Schema({
        name: {type: String, required: true},
        quantity: {
            type: quantitySchema,
            required: true
        },
        mustUse: {type: Boolean, required: false},
    },
    {_id: false}
);

const preferencesSchema = new Schema({
    servings: {type: Number, min: 1, max: 12, default: 1},
    cuisine: {type: [String], enum: CUISINES, maxLength: CUISINES.length},
    mealType: {type: [String], enum: MEAL_TYPES, maxLength: MEAL_TYPES.length},
    diet: {type: String, enum: DIETS},
    spices: {type: [String], maxLength: MAX_SPICES},
    excluded: {type: [String], maxLength: MAX_EXCLUDED},
    maxTimeMinutes: {type: Number, min: 5, max: 480},
    ambition: {type: String, enum: AMBITIONS},
    allowExtraIngredients: {type: String, enum: EXTRA_INGREDIENTS},
    assumePantryStaples: {type: Boolean},
}, {_id: false});

const recipeRequestSchema = new Schema({
        ingredients: {type: [ingredientSchema], min: 1, max: 30, required: true},
        preferences: {type: preferencesSchema},
    },
    {_id: false}
);

const stepsSchema = new Schema({
        order: {type: Number, min: 1, max: 99, required: true},
        instruction: {type: String, required: true},
        durationMinutes: {type: Number, min: 1},
    },
    {_id: false}
);

const nutritionMacrosSchema = new Schema({
        calories: {type: Number, min: 0, required: true},
        proteinG: {type: Number, min: 0, required: true},
        carbsG: {type: Number, min: 0, required: true},
        fatG: {type: Number, min: 0, required: true},
        fiberG: {type: Number, min: 0, required: true},
    },
    {_id: false},
);

const unsplashImageSchema = new Schema({
    unsplashId: {
        type: String,
        required: true
    },
    urls: {
        regular: {
            type: String,
            required: true
        },
        small: {
            type: String,
            required: true
        }
    },
    alt_description: {
        type: String,
        default: null
    },
    user: {
        name: {
            type: String,
            required: true
        },
        links: {
            html: {
                type: String,
                required: true
            }
        }
    },
    links: {
        html: {
            type: String,
            required: true
        }
    }
}, {_id: false});

const recipeResponseSchema = new Schema({
    title: {type: String, required: true},
    description: {type: String, required: true},
    servings: {type: Number, min: 1, max: 12, default: 1, required: true},
    prepTimeMinutes: {type: Number, min: 1, max: 4320, required: true},
    cookTimeMinutes: {type: Number, min: 1, max: 4320, required: true},
    difficulty: {type: String, enum: COOKING_DIFFICULTIES, required: true},
    ingredients: {type: [ingredientSchema], minLength: 1, maxLength: 30, required: true},
    steps: {type: [stepsSchema], required: true},
    totalWeightG: {type: Number, min: 1, max: 50000},
    nutritionMacrosTotal: {type: nutritionMacrosSchema, required: true},
    safety: {type: String},
    image: {type: unsplashImageSchema, default: null}
}, {_id:false});


const recipeSchema = new Schema({
        userId: {type: Schema.Types.ObjectId, ref: "User", required: true},
        recipeRequest: {type: recipeRequestSchema, required: true},
        recipeResponse: {type: recipeResponseSchema, required: true},
    },
    {timestamps: true}
);

recipeSchema.index({userId: 1, createdAt: -1});

export type IRecipe = InferSchemaType<typeof recipeSchema>;
export const Recipe = model('Recipe', recipeSchema);