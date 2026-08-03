import { useFormatters } from "../../hooks/useFormatters";

const CustomTooltip = ({active, payload, label, formatter}) => {
    const {formatCurrency} = useFormatters();
   if(!active || !payload || payload.length === 0){
    return null;
   }
   return(
    <div  className="
            bg-white
            dark:bg-gray-900
            border
            border-gray-200
            dark:border-gray-700
            rounded-lg
            shadow-lg
            p-4
        ">
        <p className="font-semibold text-gray-800 dark:text-gray-200 mb-2">
            {label}
        </p>

         {
                payload.map((item) => (
                    <div 
                        key={item.dataKey}
                        className="flex justify-between gap-6 text-sm"
                    >

                        <span className="text-gray-500 dark:text-gray-100">
                            {item.name}
                        </span>
                        {formatter === "toNumber" 
                        ? (
                           <span className="font-semibold dark:text-white">
                            {formatCurrency(item.value)}
                        </span>
                        ) : (
                            <span className="font-semibold dark:text-white ">
                                {Number(item.value).toFixed(1)}%
                            </span>
                        )}
                        

                    </div>
                ))
            }
    </div>
   )
}
export default CustomTooltip;