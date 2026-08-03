import { usePreferences } from "./usePreferences";
import formatCurrency from "../utils/currency";
import formatDate from "../utils/date";


export function useFormatters(){
    const {preferenceData} = usePreferences();
    const currency = preferenceData.currency;
    const dateFormat = preferenceData.dateFormat;
    
    return {
        formatCurrency : (amount)=>{
           return formatCurrency(amount,currency)
        },
        formatDate: (date)=>{
           return formatDate(date,dateFormat)
        }
    }

}