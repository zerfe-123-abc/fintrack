const AnalyticsCard = ({
    icon : Icon,
    title,
    value,
    description,
    bgcolor,
    color
})=> {
    return(
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 flex items-center justify-center gap-3">
          <div className={`w-12 h-12 rounded-full ${bgcolor} flex items-center justify-center`}>
            <Icon className={`w-6 h-6 ${color}`}/>
          </div>
          <div>
            <p className="text-x font-medium dark:text-gray-300 text-gray-500">
                {title}
            </p>
            <h2 className="text-2xl font-bold dark:text-gray-100 text-gray-900 mt-1">
                {value}
            </h2>
            <p className="text-sm text-gray-400 mt-1 dark:text-gray-300">
                {description}
            </p>
          </div>
        </div>
    )
}
export default AnalyticsCard;