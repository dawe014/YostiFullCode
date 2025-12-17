import { useState } from "react";
import { Modal, Form, Input, Rate, Button, message } from "antd";
import { SmileOutlined } from "@ant-design/icons";
import { contentService } from "../api/services/contentService";
import type { CreateTestimonialData } from "../api/services/contentService";
export default function TestimonialForm() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      const payload: CreateTestimonialData = {
        rating: values.rating,
        reviewText: values.reviewText,
        videoUrl: values.videoUrl, // Optional
      };

      await contentService.createTestimonial(payload);

      message.success("Thank you! Your review is pending approval.");
      setIsModalOpen(false);
      form.resetFields();
    } catch (error: any) {
      message.error(error.msg || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Button
        type="primary"
        icon={<SmileOutlined />}
        onClick={() => setIsModalOpen(true)}
        style={{ backgroundColor: "#0A1A4E" }}
      >
        Write a Review
      </Button>

      <Modal
        title="Share Your Experience"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="rating"
            label="Rating"
            rules={[{ required: true, message: "Please rate us!" }]}
          >
            <Rate allowHalf />
          </Form.Item>

          <Form.Item
            name="reviewText"
            label="Your Review"
            rules={[
              {
                required: true,
                message: "Please tell us about your experience",
              },
            ]}
          >
            <Input.TextArea rows={4} placeholder="How was our service?" />
          </Form.Item>

          <Form.Item name="videoUrl" label="Video Review URL (Optional)">
            <Input placeholder="https://youtube.com/..." />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              block
              style={{ backgroundColor: "#0A1A4E" }}
            >
              Submit Review
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
