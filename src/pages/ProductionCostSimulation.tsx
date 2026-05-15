import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AlertCircle, CheckCircle } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Form validation schema
const formSchema = z.object({
  product_type: z.enum(["booth", "backdrop", "signage", "merchandise"]),
  material_type: z.enum(["kayu", "besi", "acrylic", "kombinasi"]),
  length_m: z.number().min(0.1, "Length must be greater than 0"),
  width_m: z.number().min(0.1, "Width must be greater than 0"),
  height_m: z.number().min(0.1, "Height must be greater than 0"),
  complexity_level: z.enum(["Low", "Medium", "High"]),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  finishing_type: z.enum(["basic", "premium"]),
  installation: z.enum(["yes", "no"]),
  location_type: z.enum(["indoor", "outdoor"]),
});

type FormData = z.infer<typeof formSchema>;

interface PredictionResult {
  predicted_cost: number;
  estimated_workers: number;
  estimated_days: number;
}

const ProductionCostSimulation = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      product_type: "booth",
      material_type: "kayu",
      length_m: 1,
      width_m: 1,
      height_m: 1,
      complexity_level: "Low",
      quantity: 1,
      finishing_type: "basic",
      installation: "no",
      location_type: "indoor",
    },
  });

  useEffect(() => {
    const observer = new MutationObserver(() => {
        if (document.body.hasAttribute("data-scroll-locked")) {
        document.body.style.overflow = "scroll";
        document.body.style.paddingRight = "0px";
        }
    });

    observer.observe(document.body, { attributes: true });
    return () => observer.disconnect();
    }, []);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setError(null);
    setResult(null);

    try {
      // Convert form data to API format
      const apiData = {
        ...data,
        complexity_level: data.complexity_level.toLowerCase(),
      };

      const response = await fetch("http://127.0.0.1:5000/predict-production", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(apiData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to calculate cost");
      }

      const resultData: PredictionResult = await response.json();
      setResult(resultData);
    } catch (error) {
      console.error("Error:", error);
      setError(
        error instanceof Error ? error.message : "An error occurred while calculating the cost"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate">
      <Navigation />

      {/* Header Section */}
      <section className="bg-white py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12 text-center"
          >
            <div className="bg-primary rounded-full px-8 py-4 inline-block mb-6">
              <h2 className="text-2xl font-bold text-white">PRODUCTION COST SIMULATION</h2>
            </div>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Calculate production costs for your event needs. Fill in the details below to get an estimate.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle>Production Details</CardTitle>
                <CardDescription>
                  Enter the specifications for your production item
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Product Type */}
                  <div className="space-y-2">
                    <Label htmlFor="product_type">Product Type</Label>
                    <Select
                      value={form.watch("product_type")}
                      onValueChange={(value) => {
                        form.setValue("product_type", value as any);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select product type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="booth">Booth</SelectItem>
                        <SelectItem value="backdrop">Backdrop</SelectItem>
                        <SelectItem value="signage">Signage</SelectItem>
                        <SelectItem value="merchandise">Merchandise</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.product_type && (
                      <p className="text-sm text-red-500">{form.formState.errors.product_type.message}</p>
                    )}
                  </div>

                  {/* Material Type */}
                  <div className="space-y-2">
                    <Label htmlFor="material_type">Material Type</Label>
                    <Select
                      value={form.watch("material_type")}
                      onValueChange={(value) => {
                        form.setValue("material_type", value as any);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select material type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kayu">Kayu</SelectItem>
                        <SelectItem value="besi">Besi</SelectItem>
                        <SelectItem value="acrylic">Acrylic</SelectItem>
                        <SelectItem value="kombinasi">Kombinasi</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.material_type && (
                      <p className="text-sm text-red-500">{form.formState.errors.material_type.message}</p>
                    )}
                  </div>

                  {/* Dimensions */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="length_m">Length (m)</Label>
                      <Input
                        id="length_m"
                        type="number"
                        step="0.1"
                        {...form.register("length_m", { valueAsNumber: true })}
                      />
                      {form.formState.errors.length_m && (
                        <p className="text-sm text-red-500">{form.formState.errors.length_m.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="width_m">Width (m)</Label>
                      <Input
                        id="width_m"
                        type="number"
                        step="0.1"
                        {...form.register("width_m", { valueAsNumber: true })}
                      />
                      {form.formState.errors.width_m && (
                        <p className="text-sm text-red-500">{form.formState.errors.width_m.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="height_m">Height (m)</Label>
                      <Input
                        id="height_m"
                        type="number"
                        step="0.1"
                        {...form.register("height_m", { valueAsNumber: true })}
                      />
                      {form.formState.errors.height_m && (
                        <p className="text-sm text-red-500">{form.formState.errors.height_m.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Complexity Level */}
                  <div className="space-y-2">
                    <Label htmlFor="complexity_level">Complexity Level</Label>
                    <Select
                      value={form.watch("complexity_level")}
                      onValueChange={(value) => {
                        form.setValue("complexity_level", value as any);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select complexity level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.complexity_level && (
                      <p className="text-sm text-red-500">{form.formState.errors.complexity_level.message}</p>
                    )}
                  </div>

                  {/* Quantity */}
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      {...form.register("quantity", { valueAsNumber: true })}
                    />
                    {form.formState.errors.quantity && (
                      <p className="text-sm text-red-500">{form.formState.errors.quantity.message}</p>
                    )}
                  </div>

                  {/* Finishing Type */}
                  <div className="space-y-2">
                    <Label>Finishing Type</Label>
                    <RadioGroup
                      value={form.watch("finishing_type")}
                      onValueChange={(value) => form.setValue("finishing_type", value as any)}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="basic" id="basic" />
                        <Label htmlFor="basic">Basic</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="premium" id="premium" />
                        <Label htmlFor="premium">Premium</Label>
                      </div>
                    </RadioGroup>
                    {form.formState.errors.finishing_type && (
                      <p className="text-sm text-red-500">{form.formState.errors.finishing_type.message}</p>
                    )}
                  </div>

                  {/* Installation */}
                  <div className="space-y-2">
                    <Label>Installation Required</Label>
                    <RadioGroup
                      value={form.watch("installation")}
                      onValueChange={(value) => form.setValue("installation", value as any)}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="yes" />
                        <Label htmlFor="yes">Yes</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="no" />
                        <Label htmlFor="no">No</Label>
                      </div>
                    </RadioGroup>
                    {form.formState.errors.installation && (
                      <p className="text-sm text-red-500">{form.formState.errors.installation.message}</p>
                    )}
                  </div>

                  {/* Location Type */}
                  <div className="space-y-2">
                    <Label>Location Type</Label>
                    <RadioGroup
                      value={form.watch("location_type")}
                      onValueChange={(value) => form.setValue("location_type", value as any)}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="indoor" id="indoor" />
                        <Label htmlFor="indoor">Indoor</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="outdoor" id="outdoor" />
                        <Label htmlFor="outdoor">Outdoor</Label>
                      </div>
                    </RadioGroup>
                    {form.formState.errors.location_type && (
                      <p className="text-sm text-red-500">{form.formState.errors.location_type.message}</p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Calculating..." : "Calculate Cost"}
                  </Button>
                </form>

                {/* Error Display */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3 items-start"
                  >
                    <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                    <p className="text-sm text-red-700">{error}</p>
                  </motion.div>
                )}

                {/* Result Display */}
                {result && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-8 space-y-4"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <CheckCircle className="text-green-600" size={24} />
                      <h3 className="text-lg font-semibold text-gray-800">Calculation Result</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Predicted Cost */}
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-600 font-medium mb-2">Predicted Cost</p>
                        <p className="text-3xl font-bold text-blue-900">IDR {result.predicted_cost.toLocaleString()}</p>
                        <p className="text-xs text-blue-500 mt-2">Estimated total production cost</p>
                      </div>

                      {/* Estimated Workers */}
                      <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border border-green-200">
                        <p className="text-sm text-green-600 font-medium mb-2">Workers Needed</p>
                        <p className="text-3xl font-bold text-green-900">{result.estimated_workers} {result.estimated_workers === 1 ? 'Worker' : 'Workers'}</p>
                        <p className="text-xs text-green-500 mt-2">Number of workers required</p>
                      </div>

                      {/* Production Days */}
                      <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg border border-orange-200">
                        <p className="text-sm text-orange-600 font-medium mb-2">Production Days</p>
                        <p className="text-3xl font-bold text-orange-900">{result.estimated_days} {result.estimated_days === 1 ? 'Day' : 'Days'}</p>
                        <p className="text-xs text-orange-500 mt-2">Estimated duration in days</p>
                      </div>
                    </div>

                    <button
                      onClick={() => setResult(null)}
                      className="w-full mt-4 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      Calculate Again
                    </button>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ProductionCostSimulation;