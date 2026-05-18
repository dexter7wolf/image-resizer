<?php
/**
 * REST API Route registration.
 *
 * @package BatchImageResizer\Api
 */

namespace BatchImageResizer\Api;

use BatchImageResizer\Api\Controllers\BatchController;

/**
 * Registers custom REST API routes for the plugin.
 */
class Routes
{
    /**
     * Namespace for the REST API.
     */
    private $namespace = 'batch-image-resizer/v1';

    /**
     * Register the routes.
     */
    public function register_routes(): void
    {
        $controller = new BatchController();

        register_rest_route($this->namespace, '/process', [
            [
                'methods' => \WP_REST_Server::CREATABLE,
                'callback' => [$controller, 'process_batch'],
                'permission_callback' => [$controller, 'check_permission'],
            ],
        ]);

        register_rest_route($this->namespace, '/status/(?P<id>[\w-]+)', [
            [
                'methods' => \WP_REST_Server::READABLE,
                'callback' => [$controller, 'get_status'],
                'permission_callback' => [$controller, 'check_permission'],
            ],
        ]);
    }
}
