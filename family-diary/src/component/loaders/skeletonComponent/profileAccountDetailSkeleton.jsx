
const profileAccountDetailSkeleton = ({single = false}) => {
    return (
        <div>
            {single ? (
             <div className="fade bg-gray-300 rounded-2xl py-4 px-4 flex flex-col gap-4">
                <div className="h-6 bg-gray-400 fade rounded-2xl w-9/12"></div>
            </div>
            ): (
                <div className="h-30 fade bg-gray-300 rounded-2xl py-5 px-4 flex flex-col gap-4">
                    <div className="h-8 bg-gray-400 fade rounded-2xl w-9/12"></div>
                    <div className="h-6 bg-gray-400 fade rounded-2xl w-8/12"></div>
                    <div className="h-8 bg-gray-400 fade rounded-2xl w-6/12"></div>
                </div>
            )}
       </div>
    )
}

export default profileAccountDetailSkeleton