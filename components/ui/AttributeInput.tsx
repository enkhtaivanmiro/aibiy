"use client";

import React, { useState, useEffect } from "react";
import { Input } from "./input";
import { Button } from "./button";
import { useAuthFetch } from "@/hooks/useAuthFetch";

interface AttributeInputProps {
  value: null | {
    attributeId: string;
    attributeName: string;
    valueId: string;
    valueName: string;
  };
  onChange: (val: {
    attributeId: string;
    attributeName: string;
    valueId: string;
    valueName: string;
  }) => void;
}

export const AttributeInput: React.FC<AttributeInputProps> = ({ onChange }) => {
  const authFetch = useAuthFetch();

  const [attributeName, setAttributeName] = useState("");
  const [attributeId, setAttributeId] = useState<string | null>(null);

  const [valueName, setValueName] = useState("");
  const [valueId, setValueId] = useState<string | null>(null);

  const [suggestions, setSuggestions] = useState<
    { id: string; name: string }[]
  >([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!attributeId || !valueName) return setSuggestions([]);
    (async () => {
      setLoading(true);
      try {
        const res = await authFetch(
          `/attribute_value?attributeId=${attributeId}&search=${valueName}`
        );
        const data = await res.json();
        setSuggestions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [attributeId, valueName, authFetch]);

  const handleAdd = async () => {
    if (!attributeName.trim() || !valueName.trim()) return;

    let finalAttributeId = attributeId;
    let finalValueId = valueId;

    if (!finalAttributeId) {
      try {
        const res = await authFetch("/attribute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: attributeName }),
        });
        const data = await res.json();
        finalAttributeId = data.id;
      } catch (err) {
        console.error(err);
        return;
      }
    }

    if (!finalValueId) {
      try {
        const res = await authFetch("/attribute_value", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            attribute_id: finalAttributeId,
            name: valueName,
          }),
        });
        const data = await res.json();
        finalValueId = data.id;
      } catch (err) {
        console.error(err);
        return;
      }
    }

    onChange({
      attributeId: finalAttributeId!,
      attributeName: attributeName,
      valueId: finalValueId!,
      valueName: valueName,
    });

    setAttributeName("");
    setAttributeId(null);
    setValueName("");
    setValueId(null);
    setSuggestions([]);
  };

  return (
    <div className="flex flex-col gap-2 border p-2 rounded">
      <Input
        value={attributeName}
        placeholder="Attribute name (e.g., Color, Size)"
        onChange={(e) => setAttributeName(e.target.value)}
      />

      <div className="relative">
        <Input
          value={valueName}
          placeholder="Value (e.g., Red, XL)"
          onChange={(e) => setValueName(e.target.value)}
        />
        {loading && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            Loading...
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="absolute z-10 bg-white border mt-1 max-h-40 overflow-y-auto w-full rounded shadow">
            {suggestions.map((s) => (
              <div
                key={s.id}
                className="p-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => {
                  setValueName(s.name);
                  setValueId(s.id);
                }}
              >
                {s.name}
              </div>
            ))}
          </div>
        )}
      </div>

      <Button size="sm" variant="outline" onClick={handleAdd}>
        Add Attribute
      </Button>
    </div>
  );
};
