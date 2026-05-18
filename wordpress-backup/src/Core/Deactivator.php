<?php
/**
 * Fired during plugin deactivation.
 *
 * @package BatchImageResizer\Core
 */

namespace BatchImageResizer\Core;

/**
 * This class defines all code necessary to run during the plugin's deactivation.
 */
class Deactivator
{
    /**
     * Main deactivation method.
     */
    public static function deactivate(): void
    {
        // Potential cleanup logic could go here.
        // We avoid deleting the temp directory to prevent data loss if deactivated by mistake.
    }
}
