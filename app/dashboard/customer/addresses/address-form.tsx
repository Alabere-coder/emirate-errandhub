"use client";

import { useActionState } from "react";
import {
  createAddress,
  updateAddress,
  type AddressActionState,
} from "./actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  MapPin,
  MapPinned,
  UserRound,
  Navigation,
  Star,
} from "lucide-react";

type AddressFormValues = {
  id?: string;
  label?: string;
  recipient_name?: string | null;
  phone?: string | null;
  address_line?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  is_default?: boolean;
};

type AddressFormProps = {
  address?: AddressFormValues;
  onCancel?: () => void;
};

const initialState: AddressActionState = {};

const inputClassName =
  "h-11 rounded-xl border-border/80 bg-background shadow-sm transition-colors placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-primary/20";

export function AddressForm({ address, onCancel }: AddressFormProps) {
  const action = address?.id ? updateAddress : createAddress;

  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-7">
      {address?.id && (
        <input type="hidden" name="address_id" value={address.id} />
      )}

      {/* Location information */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 border-b border-border/70 pb-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MapPin className="size-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold">Location information</h3>
            <p className="text-xs text-muted-foreground">
              Give this address a name and specify its location.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="label">
              Address label <span className="text-destructive">*</span>
            </Label>

            <Input
              id="label"
              name="label"
              placeholder="e.g. Home, Work"
              defaultValue={address?.label ?? "Home"}
              maxLength={60}
              required
              className={inputClassName}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">
              Country <span className="text-destructive">*</span>
            </Label>

            <Input
              id="country"
              name="country"
              defaultValue={address?.country ?? "Nigeria"}
              maxLength={100}
              required
              className={inputClassName}
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="address_line">
              Street address <span className="text-destructive">*</span>
            </Label>

            <Textarea
              id="address_line"
              name="address_line"
              placeholder="House number, street, estate or nearby landmark"
              defaultValue={address?.address_line ?? ""}
              maxLength={250}
              required
              rows={3}
              className="min-h-24 resize-y rounded-xl border-border/80 bg-background shadow-sm placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-primary/20"
            />
            <p className="text-right text-xs text-muted-foreground">
              Include a nearby landmark where possible.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="city">
              City or town <span className="text-destructive">*</span>
            </Label>

            <Input
              id="city"
              name="city"
              placeholder="e.g. Ibadan"
              defaultValue={address?.city ?? ""}
              maxLength={100}
              required
              className={inputClassName}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="state">
              State <span className="text-destructive">*</span>
            </Label>

            <Input
              id="state"
              name="state"
              placeholder="e.g. Oyo"
              defaultValue={address?.state ?? ""}
              maxLength={100}
              required
              className={inputClassName}
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="postal_code">Postal code</Label>

            <Input
              id="postal_code"
              name="postal_code"
              placeholder="Enter postal code (optional)"
              defaultValue={address?.postal_code ?? ""}
              maxLength={20}
              className={inputClassName}
            />
          </div>
        </div>
      </section>

      {/* Recipient information */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 border-b border-border/70 pb-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UserRound className="size-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold">Contact information</h3>
            <p className="text-xs text-muted-foreground">
              Who should be contacted at this location?
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="recipient_name">Recipient name</Label>

            <Input
              id="recipient_name"
              name="recipient_name"
              placeholder="Full name"
              defaultValue={address?.recipient_name ?? ""}
              maxLength={120}
              className={inputClassName}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Contact phone</Label>

            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="e.g. 08012345678"
              defaultValue={address?.phone ?? ""}
              maxLength={30}
              className={inputClassName}
            />
          </div>
        </div>
      </section>

      {/* Map coordinates */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 border-b border-border/70 pb-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Navigation className="size-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold">Map coordinates</h3>
            <p className="text-xs text-muted-foreground">
              Optional GPS coordinates for more precise location identification.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="latitude">Latitude</Label>

            <Input
              id="latitude"
              name="latitude"
              type="number"
              step="any"
              placeholder="e.g. 7.3775"
              defaultValue={address?.latitude ?? ""}
              className={inputClassName}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="longitude">Longitude</Label>

            <Input
              id="longitude"
              name="longitude"
              type="number"
              step="any"
              placeholder="e.g. 3.9470"
              defaultValue={address?.longitude ?? ""}
              className={inputClassName}
            />
          </div>
        </div>
      </section>

      {/* Default address */}
      <div className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Star className="size-5" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <Label htmlFor="is_default" className="cursor-pointer font-semibold">
            Set as default address
          </Label>

          <p className="text-xs leading-5 text-muted-foreground">
            Use this as your preferred location when making future service
            requests.
          </p>
        </div>

        <Checkbox
          id="is_default"
          name="is_default"
          value="on"
          defaultChecked={address?.is_default ?? false}
          className="mt-1"
        />
      </div>

      {/* Action feedback */}
      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>{state.error}</p>
        </div>
      )}

      {state.success && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <p>{state.success}</p>
        </div>
      )}

      {/* Form actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
            className="h-11 rounded-xl px-6"
          >
            Cancel
          </Button>
        )}

        <Button
          type="submit"
          disabled={isPending}
          className="h-11 rounded-xl px-7 shadow-sm shadow-primary/10"
        >
          {isPending ? (
            <LoaderCircle className="mr-2 size-4 animate-spin" />
          ) : (
            <CheckCircle2 className="mr-2 size-4" />
          )}

          {isPending
            ? "Saving address..."
            : address?.id
              ? "Save changes"
              : "Save address"}
        </Button>
      </div>
    </form>
  );
}
