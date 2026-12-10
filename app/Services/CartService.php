<?php

namespace App\Services;

use Illuminate\Contracts\Session\Session;

class CartService
{
    private const SESSION_KEY = 'cart';

    /**
     * @return list<array{product_id: int, quantity: int}>
     */
    public function read(Session $session): array
    {
        $raw = $session->get(self::SESSION_KEY, []);

        return is_array($raw) ? array_values($raw) : [];
    }

    /**
     * @param  list<array{product_id: int, quantity: int}>  $entries
     */
    public function write(Session $session, array $entries): void
    {
        if ($entries === []) {
            $session->forget(self::SESSION_KEY);
        } else {
            $session->put(self::SESSION_KEY, array_values($entries));
        }
    }

    public function clear(Session $session): void
    {
        $session->forget(self::SESSION_KEY);
    }

    public function count(Session $session): int
    {
        return array_sum(array_column($this->read($session), 'quantity'));
    }
}
