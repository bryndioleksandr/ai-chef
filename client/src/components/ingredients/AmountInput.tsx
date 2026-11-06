import {Scale} from 'lucide-react';
import {FormField} from "../FormField.tsx";

interface AmountInputProps {
    value: string;
    onChange: (value:string) => void;
    error?: string;
}

export const AmountInput = ({value, onChange, error}:AmountInputProps) => {
    return (
        <FormField value={value} label='Amount' icon={<Scale/>} error={error} onChange={e => onChange(e.target.value)} />
    )
}