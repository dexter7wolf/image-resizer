<?php
/**
 * REST API Controller for batch operations.
 *
 * @package BatchImageResizer\Api\Controllers
 */

namespace BatchImageResizer\Api\Controllers;

use BatchImageResizer\Services\ImageProcessor;
use WP_REST_Request;
use WP_REST_Response;
use WP_Error;

/**
 * Handles incoming REST API requests for image processing batches.
 */
class BatchController
{
    /**
     * Check if the current user has permission to perform batch operations.
     *
     * @return bool|\WP_Error
     */
    public function check_permission()
    {
        if (!current_user_can('manage_options')) {
            return new WP_Error('rest_forbidden', __('You do not have permission to access this endpoint.', 'batch-image-resizer'), ['status' => 401]);
        }
        return true;
    }

    /**
     * Process a batch of images.
     *
     * @param WP_REST_Request $request The REST request object.
     * @return WP_REST_Response|\WP_Error
     */
    public function process_batch(WP_REST_Request $request)
    {
        $params = $request->get_params();

        // Validate parameters
        if (empty($params['images'])) {
            return new WP_Error('missing_params', __('No images provided.', 'batch-image-resizer'), ['status' => 400]);
        }

        $config = [
            'format' => $params['format'] ?? 'jpg',
            'max_weight' => $params['max_weight'] ?? 500, // KB
            'width' => $params['width'] ?? 1920,
            'height' => $params['height'] ?? 1080,
        ];

        // In a real scenario, this would potentially queue a background task.
        // For now, we'll implement the service call and return a mock success.
        $processor = new ImageProcessor();

        // Logic to loop through images and process them would go here.
        // We'll return a batch ID for the frontend to track progress.
        $batch_id = uniqid('bir_batch_');

        return new WP_REST_Response([
            'success' => true,
            'batch_id' => $batch_id,
            'message' => __('Batch processing started.', 'batch-image-resizer'),
        ], 200);
    }

    /**
     * Get the status of a specific batch.
     *
     * @param WP_REST_Request $request The REST request object.
     * @return WP_REST_Response|\WP_Error
     */
    public function get_status(WP_REST_Request $request)
    {
        $id = $request['id'];

        // Placeholder for status tracking logic (transients or database).
        return new WP_REST_Response([
            'id' => $id,
            'status' => 'processing',
            'progress' => 50,
        ], 200);
    }
}
