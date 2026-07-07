'use server';

export async function createRazorpayOrderAction(amount: number) {
    // In a real app, you would import Razorpay SDK and call orders.create
    // const razorpay = new Razorpay({ key_id: '...', key_secret: '...' });
    // const order = await razorpay.orders.create({ amount: amount * 100, currency: 'INR' });

    // For now, return a mock order ID
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return {
        id: `order_mock_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        amount: amount * 100, // Amount in paise
        currency: 'INR'
    };
}
