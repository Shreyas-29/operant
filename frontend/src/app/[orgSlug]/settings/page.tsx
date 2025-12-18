"use client";

import React from 'react';

const SettingsPage = () => {
    return (
        <div className="space-y-6 max-w-2xl">
            <div className="space-y-1">
                <h1 className="text-2xl md:text-3xl font-semibold">
                    Settings
                </h1>
                <p className="text-sm text-muted-foreground">
                    Manage your organization preferences and account settings
                </p>
            </div>

            <div className="pt-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-blue-500 animate-pulse" />
                    Coming Soon
                </div>
                <h2 className="text-lg font-medium mt-4">
                    New features are on the way
                </h2>
                <p className="text-sm text-muted-foreground mt-1 max-w-md">
                    We're working on organization controls and customization features. This section will be updated soon
                </p>
            </div>
        </div>
    );
};

export default SettingsPage;
