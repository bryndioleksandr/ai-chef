import {IngredientInput} from "./IngredientInput.tsx";
import {AmountInput} from "./AmountInput.tsx";
import {UnitSelect} from "./UnitSelect.tsx";
import {ButtonLink} from "../ButtonLink.tsx";
import {CirclePlus} from "lucide-react";
import {useState} from "react";
import {ingredientSchema, type Ingredient, type IngredientUnit, type Quantity} from "../../schemas/ingredient.schema.ts";

interface AddIngredientProps {
    onIngredientAdd: (ingredient: Ingredient) => void;
}

type QuantityMode = Quantity['type'];

const MODES: { value: QuantityMode; label: string }[] = [
    {value: 'exact', label: 'Exact amount'},
    {value: 'plenty', label: 'Plenty'},
    {value: 'to_taste', label: 'To taste'},
];

const collectErrors = (issues: { path: PropertyKey[]; message: string }[]) => {
    const errors: Record<string, string> = {};
    for (const issue of issues) {
        const key = String(issue.path[issue.path.length - 1] ?? 'form');
        if (!errors[key]) errors[key] = issue.message;
    }
    return errors;
};

export const AddIngredient = ({onIngredientAdd}: AddIngredientProps) => {
    const [name, setName] = useState('');
    const [mode, setMode] = useState<QuantityMode>('exact');
    const [amount, setAmount] = useState('');
    const [unit, setUnit] = useState<IngredientUnit>('g');
    const [errors, setErrors] = useState<Record<string, string>>({});

    const clearError = (key: string) =>
        setErrors(prev => {
            if (!prev[key]) return prev;
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const {[key]: _removed, ...rest} = prev;
            return rest;
        });

    const handleAdd = () => {
        const quantity = mode === 'exact'
            ? {type: 'exact', amount: amount.replace(',', '.'), unit}
            : {type: mode};

        const result = ingredientSchema.safeParse({
            id: crypto.randomUUID(),
            name,
            quantity,
        });

        if (!result.success) {
            setErrors(collectErrors(result.error.issues));
            return;
        }

        onIngredientAdd(result.data);

        setErrors({});
        setName('');
        setAmount('');
        setUnit('g');
        setMode('exact');
    };

    return (
        <div className="flex flex-col gap-3 p-3">
            <IngredientInput
                value={name}
                error={errors.name}
                onChange={value => {
                    setName(value);
                    clearError('name');
                }}
            />
            <div role="radiogroup" aria-label="Quantity type" className="grid grid-cols-3 gap-2">
                {MODES.map(item => (
                    <button
                        key={item.value}
                        type="button"
                        role="radio"
                        aria-checked={mode === item.value}
                        onClick={() => {
                            setMode(item.value);
                            setErrors({});
                        }}
                        className={`rounded-lg border px-2 py-2 text-sm ${
                            mode === item.value
                                ? 'border-text bg-text/15 text-text'
                                : 'border-gray-600 text-neutral'
                        }`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {mode === 'exact' && (
                <div className="grid grid-cols-2 gap-3">
                    <AmountInput
                        value={amount}
                        error={errors.amount}
                        onChange={value => {
                            setAmount(value);
                            clearError('amount');
                        }}
                    />
                    <UnitSelect
                        value={unit}
                        error={errors.unit}
                        onChange={value => {
                            setUnit(value);
                            clearError('unit');
                        }}
                    />
                </div>
            )}

            <ButtonLink
                buttonText='Add ingredient'
                icon={<CirclePlus/>}
                iconPosition='right'
                className='justify-center'
                onClick={handleAdd}
            />
        </div>
    );
};
