import {Scale} from 'lucide-react';
import {FormField} from "../FormField.tsx";

interface AmountInputProps {
    value: string;
    onChange: (value:string) => void;
}

export const AmountInput = ({value, onChange}:AmountInputProps) => {
    return (
        <FormField value={value} label='Amount' icon={<Scale/>} onChange={e => onChange(e.target.value)} />
    )
}