const DashboardStatCard = ({
    icon: Icon,
    title,
    value,
    description,
    iconbg,
    iconColor
}
) => {
    return (
        <div className="
         bg-white p-3 
         dark:bg-gray-900
         rounded-lg 
         shadow border 
         border-gray-100
         dark:border-gray-800
         hover:shadow-md
         transition-all
         duration-200
         ">
            <div className="flex gap-4 items-center">
                <div className={`p-3 rounded-full ${iconbg} `}>
                    <Icon size={22} className={`${iconColor}`} />
                </div>

                <div>
                    <p className="text-gray-600 dark:text-white font-semibold">
                        {title}
                    </p>
                    <h2 className="text-2xl font-bold mt-1 dark:text-white">
                        {value}
                    </h2>
                    <p className="text-sm text-gray-400 dark:text-gray-300 mt-2">
                        {description}
                    </p>
                </div>

            </div>
        </div>
    )
}
export default DashboardStatCard;