import User from "../models/User.js";

// Get all supplier and supermarket accounts waiting for approval
export const getPendingAccounts = async (req, res, next) => {
  try {
    const accounts = await User.find({
      role: { $in: ["supplier", "supermarket"] },
      status: "pending",
    }).select("-password");

    res.status(200).json({
      success: true,
      count: accounts.length,
      accounts,
    });
  } catch (error) {
    next(error);
  }
};

// Approve a supplier or supermarket account
export const approveAccount = async (req, res, next) => {
  try {
    const { id } = req.params;

    const account = await User.findById(id);

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    if (!["supplier", "supermarket"].includes(account.role)) {
      return res.status(400).json({
        success: false,
        message: "Only supplier or supermarket accounts can be approved",
      });
    }

    account.status = "active";
    await account.save();

    res.status(200).json({
      success: true,
      message: "Account approved successfully",
      account: {
        id: account._id,
        name: account.name,
        email: account.email,
        role: account.role,
        status: account.status,
      },
    });
  } catch (error) {
    next(error);
  }
};