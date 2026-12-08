export function validateTransactionField(fieldName, value) {
    const strValue = String(value ?? "").trim();

    switch (fieldName) {
        case "title":
            if (strValue === "") {
                return "Title is required";
            }
            if (strValue.length < 2) {
                return "Title must be at least 2 characters";
            }
            return null;

        case "amount":
            if (strValue === "") {
                return "Amount is required";
            }
            if (isNaN(Number(strValue))) {
                return "Amount must be a number";
            }
            if (Number(strValue) <= 0) {
                return "Amount must be greater than zero";
            }
            return null;

        case "categoryId":
        case "category":
            if (strValue === "") {
                return "Category must be selected";
            }
            return null;

        case "type":
            if (strValue === "") {
                return "Type must be selected";
            }
            return null;

        case "date":
            if (strValue === "") {
                return "Date is required";
            }
            return null;

        default:
            return null;
    }
}

export function validateTransaction(transactionData) {
    const errors = {};
    const requiredFields = ["title", "amount", "type", "categoryId", "date"];

    for (const fieldName of requiredFields) {
        const fieldError = validateTransactionField(
            fieldName,
            transactionData?.[fieldName]
        );
        if (fieldError) {
            errors[fieldName] = fieldError;
        }
    }

    return errors;
}
