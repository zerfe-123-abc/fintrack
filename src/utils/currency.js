export default function formatCurrency(
    amount,
    currency = "ETB"
) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
    }).format(amount);
}