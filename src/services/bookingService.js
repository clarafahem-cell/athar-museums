
import axiosClient from "../api/axiosClient";

// Get available dates and time slots
export const getBookingAvailability = async ({
  museumId,
  date,
  tourType,
}) => {
  const response = await axiosClient.get("/api/bookings/availability", {
    params: {
      museumId,
      date,
      tourType,
    },
  });

  return response.data;
};

// Create a booking
export const createBooking = async (bookingData) => {
  const response = await axiosClient.post("/api/bookings", bookingData);
  return response.data;
};

// Get user's bookings
export const getMyBookings = async (params = {}) => {
  const response = await axiosClient.get("/api/bookings", { params });
  return response.data;
};

// Get booking details
export const getBookingDetails = async (bookingId) => {
  const response = await axiosClient.get(`/api/bookings/${bookingId}`);
  return response.data;
};

// Cancel a booking
export const cancelBooking = async (bookingId) => {
  const response = await axiosClient.patch(
    `/api/bookings/${bookingId}/cancel`
  );
  return response.data;
};
