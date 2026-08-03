const ClearAllDialog = ({ onClose, onConfirm }) => {
    return (
        <div className="fixed z-100 inset-0 flex items-center justify-center bg-black/10 dark:bg-black/50">
            <div className="bg-white dark:bg-gray-900 p-4 border border-gray-100 dark:border-gray-700 rounded-lg">
                <p className="text-red-600 text-2xl font-bold mb-3 text-center">Are you sure?</p>
                <p className="font-semibold dark:text-gray-100">This action will remove your recorded  <br /> transactions
                    and settings!</p>
                <div className="flex items-center justify-around mt-3">
                    <button
                    onClick={onConfirm}
                     className="bg-red-600 text-white font-semibold py-2 px-3 cursor-pointer hover:bg-red-700 rounded-lg">
                        Clear
                    </button>
                    <button
                 onClick={()=>{
                    onClose(false)
                 }}
                 className="bg-gray-500 text-white font-semibold py-2 px-3 cursor-pointer hover:bg-gray-600 rounded-lg">
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    )
}
export default ClearAllDialog;