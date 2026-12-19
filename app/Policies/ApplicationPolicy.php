<?php

namespace App\Policies;

use App\Models\Application;
use App\Models\User;

class ApplicationPolicy
{
    public function view(User $user, Application $application): bool
    {
        return $user->isAdmin();
    }

    public function changeStatus(User $user, Application $application): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, Application $application): bool
    {
        return $user->isAdmin();
    }
}
