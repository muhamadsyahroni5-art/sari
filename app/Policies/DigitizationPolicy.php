<?php

namespace App\Policies;

use App\Enums\DigitizationStatus;
use App\Models\Digitization;
use App\Models\User;

class DigitizationPolicy
{
    public function view(User $user, Digitization $digitization): bool
    {
        return $user->can('digitizations.view');
    }

    public function create(User $user): bool
    {
        return $user->can('digitizations.create');
    }

    public function update(User $user, Digitization $digitization): bool
    {
        return $user->can('digitizations.update')
            && in_array($digitization->status?->value ?? $digitization->status, [DigitizationStatus::Register->value, DigitizationStatus::Revision->value]);
    }

    public function verify(User $user, Digitization $digitization): bool
    {
        return $user->can('digitizations.verify');
    }

    public function approve(User $user, Digitization $digitization): bool
    {
        return $user->can('digitizations.approve');
    }

    public function scan(User $user, Digitization $digitization): bool
    {
        return $user->can('digitizations.update');
    }

    public function ocr(User $user, Digitization $digitization): bool
    {
        return $user->can('digitizations.update');
    }

    public function qc(User $user, Digitization $digitization): bool
    {
        return $user->can('qc.view');
    }

    public function qcApprove(User $user, Digitization $digitization): bool
    {
        return $user->can('qc.approve');
    }

    public function delete(User $user, Digitization $digitization): bool
    {
        return $user->can('digitizations.delete')
            && in_array($digitization->status?->value ?? $digitization->status, [DigitizationStatus::Register->value, DigitizationStatus::Revision->value]);
    }

    public function report(User $user, Digitization $digitization): bool
    {
        return $user->can('digitizations.generate_report');
    }
}
