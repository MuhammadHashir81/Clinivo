console.log('date')



function gettingDates() {
    const startDate = new Date()
    const endDate = new Date()


    startDate.setMonth(0,1)
    startDate.setHours(0, 0, 0, 0)

    // endDate.setMonth(endDate.getMonth() + 1,  0);
    // endDate.setHours(23, 59, 59, 999);

    console.log(startDate, endDate)

    return { startDate, endDate }
}


gettingDates()