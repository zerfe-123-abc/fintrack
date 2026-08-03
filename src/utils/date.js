export default function formatDate(dateString, format = "DD/MM/YYYY") {
    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    const monthNames = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec"
    ];

    const monthShort = monthNames[date.getMonth()];


    switch(format){

        case "DD/MM/YYYY":
            return `${day}/${month}/${year}`;


        case "MM/DD/YYYY":
            return `${month}/${day}/${year}`;


        case "YYYY-MM-DD":
            return `${year}-${month}-${day}`;


        case "DD MMM YYYY":
            return `${day} ${monthShort} ${year}`;


        case "MMM DD, YYYY":
            return `${monthShort} ${day}, ${year}`;


        default:
            return `${day}/${month}/${year}`;
    }
}