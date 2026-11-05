import {Scale} from 'lucide-react';
import {FormField} from "../FormField.tsx";
import {useState} from "react";

export const AmountInput = () => {
    const [amount, setAmount] = useState<string>('')
    return (
        <FormField value={amount} label='Amount' icon={<Scale/>} onChange={e => setAmount(e.target.value)} />
    )
}