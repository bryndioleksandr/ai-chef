import {Schema, model, InferSchemaType} from 'mongoose'

const ingredientSchema = new Schema({
    ingredient: {type: String, required: true},
    amount: {type: Number, required: true},
    unit: {type: String, enum: ['g', 'kg', 'ml', 'l', 'pcs'], default: 'g', required: true},
}, {_id: false});

const recipeSchema = new Schema({
    ingredients: [ingredientSchema],
    title: {type: String, required: true},
    userId: {type: Schema.Types.ObjectId, ref: "User"}
},
    {timestamps: true}
);

export type IRecipe = InferSchemaType<typeof recipeSchema>;
export const Recipe = model('Recipe', recipeSchema);