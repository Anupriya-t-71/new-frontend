import { useForm } from "react-hook-form";
import { joiResolver } from "@hookform/resolvers/joi";

import { useCreateOrderMutation } from "@/features/orders/api/ordersApi";
import { createOrderSchema } from "@/features/orders/schemas/order.schema";
import type { CreateOrderPayload } from "@/features/orders/types/order.types";

export default function OrderForm() {
    const [createOrder, { isLoading }] = useCreateOrderMutation();

    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors },
    } = useForm<CreateOrderPayload>({
        resolver: joiResolver(createOrderSchema),
        defaultValues: {
            customerName: "",
            customerPhone: "",
            pickupAddress: "",
            deliveryAddress: "",
        },
    });

    const onSubmit = async (data: CreateOrderPayload) => {
        try {
            await createOrder(data).unwrap();
            reset();
        } catch {
            setError("root.server", {
                message: "Failed to create order.",
            });
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <h2>Create Order</h2>

            <label>
                Customer Name
                <input {...register("customerName")} />
            </label>
            <p>{errors.customerName?.message}</p>

            <label>
                Phone Number
                <input {...register("customerPhone")} />
            </label>
            <p>{errors.customerPhone?.message}</p>

            <label>
                Pickup Address
                <input {...register("pickupAddress")} />
            </label>
            <p>{errors.pickupAddress?.message}</p>

            <label>
                Delivery Address
                <input {...register("deliveryAddress")} />
            </label>
            <p>{errors.deliveryAddress?.message}</p>

            {errors.root?.server && (
                <p role="alert">{errors.root.server.message}</p>
            )}

            <button type="submit" disabled={isLoading}>
                {isLoading ? "Creating..." : "Create Order"}
            </button>
        </form>
    );
}