class ApiFeatures
{
    constructor(mongooseQuery, queryData)
    {
        this.mongooseQuery = mongooseQuery;
        this.queryData = queryData;
    }

    // 1. Pagination
    paginate()
    {
        let { page, limit } = this.queryData;
        page = page * 1 || 1;
        if (page < 1) page = 1;
        limit = limit * 1 || 10;
        const skip = (page - 1) * limit;
        this.mongooseQuery.skip(skip).limit(limit);
        return this;
    }

    // 2. Filtering
    filter()
    {
        const excludedFields = ['page', 'limit', 'sort', 'fields', 'search'];
        let queryFields = { ...this.queryData };
        excludedFields.forEach(field => delete queryFields[field]);

        let queryStr = JSON.stringify(queryFields);
        queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);
        queryFields = JSON.parse(queryStr);

        this.mongooseQuery.find(queryFields);
        return this;
    }

    // 3. Sorting
    sort()
    {
        if (this.queryData.sort)
        {
            const sortBy = this.queryData.sort.split(',').join(' ');
            this.mongooseQuery.sort(sortBy);
        } else
        {
            this.mongooseQuery.sort('-createdAt');
        }
        return this;
    }

    // 4. Field Limiting (Projections)
    limitFields()
    {
        if (this.queryData.fields)
        {
            const fields = this.queryData.fields.split(',').join(' ');
            this.mongooseQuery.select(fields);
        } else
        {
            this.mongooseQuery.select('-__v');
        }
        return this;
    }

    // 5. Searching
    search()
    {
        if (this.queryData.search)
        {
            this.mongooseQuery.find({
                $or: [
                    { title: { $regex: this.queryData.search, $options: 'i' } },
                    { description: { $regex: this.queryData.search, $options: 'i' } },
                    { 'location.city': { $regex: this.queryData.search, $options: 'i' } },
                    { 'location.district': { $regex: this.queryData.search, $options: 'i' } },
                ],
            });
        }
        return this;
    }
}

export default ApiFeatures; 