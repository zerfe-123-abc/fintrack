
export function validateTransactionField(fieldName, value){
    switch(fieldName){
        case "title":
            if(value.trim() === ""){
                return "Title is required";
            }else if(value.trim().length < 2){
                return "Title must be at least 2 characters"
            }
                return null;
            
        case "amount":
            if(value.trim() === ""){
                return "Amount is required";
            }else if(isNaN(value)){
                return "Amount must be a number";
            
            }else if(Number(value) <= 0){
                return "Amount must be greaterthan zero"
            }
                return null;
            
        case "category":
            if(value===""){
                return "Category must be selected"
            }
                return null;
            
        case "type":
            if(value===""){
                return "Type must be selected"
            }
                return null
            
        case "date":
            if(value===""){
                return "Date is required"
            }
                return null
            
           
        default:
            return null
        }  
         
}
export function validateTransaction(transactionData){
   const errors = {};

   Object.entries(transactionData).forEach(([fieldName,value])=>{
    const fieldError = validateTransactionField(fieldName,value);
    
    if(fieldError){
     errors[fieldName] = fieldError;
    }
    
})
return errors;
}