import Order from "../models/Order.js";

export const getSalesAnalytics = async (req, res, next) => {
  try {
    const deliveredFilter = {
      status: "delivered",
    };

    const [
      summaryResult,
      monthlyRevenue,
      topProducts,
    ] = await Promise.all([
      Order.aggregate([
        {
          $match: deliveredFilter,
        },
        {
          $unwind: "$items",
        },
        {
          $group: {
            _id: null,
            totalRevenue: {
              $sum: "$items.subtotal",
            },
            totalUnits: {
              $sum: "$items.quantity",
            },
            orderIds: {
              $addToSet: "$_id",
            },
          },
        },
        {
          $project: {
            _id: 0,
            totalRevenue: 1,
            totalUnits: 1,
            totalOrders: {
              $size: "$orderIds",
            },
          },
        },
      ]),

      Order.aggregate([
        {
          $match: {
            ...deliveredFilter,
            createdAt: {
              $gte: new Date(
                new Date().getFullYear(),
                new Date().getMonth() - 5,
                1
              ),
            },
          },
        },
        {
          $unwind: "$items",
        },
        {
          $group: {
            _id: {
              year: {
                $year: {
                  date: "$createdAt",
                  timezone: "Asia/Kolkata",
                },
              },
              month: {
                $month: {
                  date: "$createdAt",
                  timezone: "Asia/Kolkata",
                },
              },
            },
            revenue: {
              $sum: "$items.subtotal",
            },
            units: {
              $sum: "$items.quantity",
            },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]),

      Order.aggregate([
        {
          $match: deliveredFilter,
        },
        {
          $unwind: "$items",
        },
        {
          $group: {
            _id: "$items.productName",
            revenue: {
              $sum: "$items.subtotal",
            },
            unitsSold: {
              $sum: "$items.quantity",
            },
          },
        },
        {
          $sort: {
            revenue: -1,
          },
        },
        {
          $limit: 10,
        },
        {
          $project: {
            _id: 0,
            productName: "$_id",
            revenue: 1,
            unitsSold: 1,
          },
        },
      ]),
    ]);

    const summary = summaryResult[0] || {
      totalRevenue: 0,
      totalUnits: 0,
      totalOrders: 0,
    };

    res.status(200).json({
      success: true,
      message: "Sales analytics fetched successfully",
      data: {
        summary,
        monthlyRevenue,
        topProducts,
        dataSource: "Delivered marketplace orders",
      },
    });
  } catch (error) {
    next(error);
  }
};
